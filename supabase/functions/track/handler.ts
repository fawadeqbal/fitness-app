import { z } from 'zod';

import {
  classifyDevice,
  classifyOs,
  classifySource,
  isBot,
  referrerHost,
  type Device,
  type Os,
  type Source,
} from './classify.ts';
import { clientIp, type GeoLookup } from './geo.ts';

/** One stored event. Matches the arguments of `record_site_visit` (see the migration). */
export interface SiteVisit {
  kind: 'view' | 'download';
  path: string;
  locale: 'en' | 'ur';
  visitorHash: string;
  source: Source;
  referrerHost: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  countryCode: string | null;
  city: string | null;
  device: Device;
  os: Os;
}

/** Data access for the handler; the Supabase version lives in store.ts, tests use a fake. */
export interface TrackStore {
  /** false when the visitor hit the hourly flood guard and nothing was stored. */
  record(visit: SiteVisit): Promise<boolean>;
}

export interface TrackDeps {
  store: TrackStore;
  geo: GeoLookup;
  now(): number;
  /** Secret that seeds the daily salt. Never stored with the data. */
  secret: string;
  /** Site origins allowed to send events; empty allows any (local development). */
  allowedOrigins: readonly string[];
  /** Error reporting without personal data: a code, never an IP or user agent. */
  reportError(code: string): void;
}

const MAX_TEXT = 100;
const MAX_REFERRER = 2048;
const MAX_PATH = 200;

const utmValue = z
  .string()
  .max(MAX_REFERRER)
  .transform((value) => value.trim().slice(0, MAX_TEXT) || null)
  .nullish()
  .transform((value) => value ?? null);

/** What the site sends. Kept small on purpose: no ids, no screen sizes, no fingerprints. */
export const trackEventSchema = z.object({
  kind: z.enum(['view', 'download']),
  path: z
    .string()
    .max(MAX_PATH)
    .transform((value) => value.toLowerCase())
    .pipe(z.string().regex(/^\/[a-z0-9/_-]*$/)),
  locale: z.enum(['en', 'ur']),
  referrer: z.string().max(MAX_REFERRER).optional().default(''),
  utm: z
    .object({ source: utmValue, medium: utmValue, campaign: utmValue })
    .optional()
    .default({ source: null, medium: null, campaign: null }),
});

export type TrackEvent = z.infer<typeof trackEventSchema>;

const hex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');

const encoder = new TextEncoder();

/**
 * A different salt every UTC day, derived from the secret, so a hash means "the same browser
 * today" and nothing more. The salt itself is never stored.
 */
export async function dailySalt(secret: string, at: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const day = new Date(at).toISOString().slice(0, 10);
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(day)));
}

export async function visitorHash(salt: string, ip: string, userAgent: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(`${salt}${ip}|${userAgent}`)));
}

const corsHeaders = (origin: string): Record<string, string> => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
});

const hostOf = (origin: string | null): string | null => {
  if (!origin) return null;
  try {
    return new URL(origin).hostname;
  } catch {
    return null;
  }
};

/** The origin to echo back, '*' when any is allowed, or null when this one is not. */
function allowOrigin(origin: string | null, allowed: readonly string[]): string | null {
  if (allowed.length === 0) return '*';
  return origin && allowed.includes(origin) ? origin : null;
}

async function readEvent(req: Request): Promise<TrackEvent | null> {
  // Sent as text/plain so the browser skips the CORS preflight; the body is still JSON.
  const text = await req.text().catch(() => '');
  if (text.length > MAX_REFERRER * 2) return null;
  try {
    const parsed = trackEventSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function handleTrackRequest(req: Request, deps: TrackDeps): Promise<Response> {
  const origin = req.headers.get('Origin');
  const allowed = allowOrigin(origin, deps.allowedOrigins);
  if (!allowed) return new Response(null, { status: 403 });
  const headers = corsHeaders(allowed);
  const reply = (status: number) => new Response(null, { status, headers });

  if (req.method === 'OPTIONS') return reply(204);
  if (req.method !== 'POST') return reply(405);
  if (!deps.secret) {
    deps.reportError('track_missing_secret');
    return reply(503);
  }

  const event = await readEvent(req);
  if (!event) return reply(400);
  const userAgent = req.headers.get('User-Agent') ?? '';
  // Crawlers and link previews are not people; answer politely and store nothing.
  if (isBot(userAgent)) return reply(204);

  try {
    const ip = clientIp(req.headers);
    const at = deps.now();
    const [place, hash] = await Promise.all([
      deps.geo(ip, req.headers),
      dailySalt(deps.secret, at).then((salt) => visitorHash(salt, ip, userAgent)),
    ]);
    const fromHost = referrerHost(event.referrer, hostOf(origin));
    await deps.store.record({
      kind: event.kind,
      path: event.path,
      locale: event.locale,
      visitorHash: hash,
      source: classifySource(fromHost, event.utm.source !== null || event.utm.campaign !== null),
      referrerHost: fromHost,
      utmSource: event.utm.source,
      utmMedium: event.utm.medium,
      utmCampaign: event.utm.campaign,
      countryCode: place.countryCode,
      city: place.city,
      device: classifyDevice(userAgent),
      os: classifyOs(userAgent),
    });
    return reply(204);
  } catch {
    deps.reportError('track_record_failed');
    return reply(500);
  }
}
