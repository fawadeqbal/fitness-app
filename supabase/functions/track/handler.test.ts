import { assert, assertEquals, assertNotEquals } from '@std/assert';

import type { GeoLookup } from './geo.ts';
import {
  dailySalt,
  handleTrackRequest,
  visitorHash,
  type SiteVisit,
  type TrackDeps,
} from './handler.ts';

const NOW = Date.parse('2026-12-06T10:00:00Z');
const PHONE =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const SITE = 'https://pulsepeak.app';

function fakeStore(result = true) {
  const visits: SiteVisit[] = [];
  return {
    visits,
    store: {
      record: async (visit: SiteVisit) => {
        visits.push(visit);
        return result;
      },
    },
  };
}

const lahore: GeoLookup = async () => ({ countryCode: 'PK', city: 'Lahore' });

const deps = (overrides: Partial<TrackDeps> = {}): TrackDeps => ({
  store: fakeStore().store,
  geo: lahore,
  now: () => NOW,
  secret: 'test-secret',
  allowedOrigins: [SITE],
  reportError: () => {},
  ...overrides,
});

const event = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('http://local/track', {
    method: 'POST',
    headers: {
      Origin: SITE,
      'Content-Type': 'text/plain;charset=UTF-8',
      'User-Agent': PHONE,
      'X-Forwarded-For': '203.0.113.7, 10.0.0.1',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const VIEW = { kind: 'view', path: '/ur/', locale: 'ur', referrer: '', utm: {} };

Deno.test('stores a view with coarse buckets and no raw IP or user agent', async () => {
  const { store, visits } = fakeStore();
  const response = await handleTrackRequest(event(VIEW), deps({ store }));
  assertEquals(response.status, 204);
  assertEquals(response.headers.get('Access-Control-Allow-Origin'), SITE);
  assertEquals(visits.length, 1);
  const visit = visits[0]!;
  assertEquals(visit.kind, 'view');
  assertEquals(visit.path, '/ur/');
  assertEquals(visit.locale, 'ur');
  assertEquals(visit.source, 'direct');
  assertEquals(visit.countryCode, 'PK');
  assertEquals(visit.city, 'Lahore');
  assertEquals(visit.device, 'mobile');
  assertEquals(visit.os, 'android');
  assert(/^[0-9a-f]{64}$/.test(visit.visitorHash));
  const stored = JSON.stringify(visit);
  assert(!stored.includes('203.0.113.7'));
  assert(!stored.includes('Pixel'));
});

Deno.test('the visitor hash is stable within a day and changes the next day', async () => {
  const { store, visits } = fakeStore();
  await handleTrackRequest(event(VIEW), deps({ store }));
  await handleTrackRequest(event(VIEW), deps({ store }));
  await handleTrackRequest(event(VIEW), deps({ store, now: () => NOW + 86_400_000 }));
  assertEquals(visits[0]!.visitorHash, visits[1]!.visitorHash);
  assertNotEquals(visits[0]!.visitorHash, visits[2]!.visitorHash);
});

Deno.test('the hash depends on the secret, the IP and the browser', async () => {
  const salt = await dailySalt('a', NOW);
  assertNotEquals(salt, await dailySalt('b', NOW));
  const base = await visitorHash(salt, '203.0.113.7', PHONE);
  assertNotEquals(base, await visitorHash(salt, '203.0.113.8', PHONE));
  assertNotEquals(base, await visitorHash(salt, '203.0.113.7', 'Other browser'));
});

Deno.test('classifies search, social and campaign traffic', async () => {
  const { store, visits } = fakeStore();
  const run = (body: unknown) => handleTrackRequest(event(body), deps({ store }));
  await run({ ...VIEW, referrer: 'https://www.google.com/' });
  await run({ ...VIEW, referrer: 'https://l.facebook.com/l.php?u=x' });
  await run({ ...VIEW, referrer: 'https://blog.example.org/post', utm: {} });
  await run({ ...VIEW, utm: { source: ' newsletter ', medium: 'email', campaign: 'launch' } });
  await run({ ...VIEW, referrer: 'https://pulsepeak.app/ur/' });
  assertEquals(
    visits.map((visit) => [visit.source, visit.referrerHost]),
    [
      ['search', 'google.com'],
      ['social', 'l.facebook.com'],
      ['referral', 'blog.example.org'],
      ['campaign', null],
      ['direct', null],
    ],
  );
  assertEquals(visits[3]!.utmSource, 'newsletter');
  assertEquals(visits[3]!.utmMedium, 'email');
  assertEquals(visits[3]!.utmCampaign, 'launch');
});

Deno.test('records download clicks', async () => {
  const { store, visits } = fakeStore();
  const body = { kind: 'download', path: '/download/', locale: 'en' };
  assertEquals((await handleTrackRequest(event(body), deps({ store }))).status, 204);
  assertEquals(visits[0]!.kind, 'download');
  assertEquals(visits[0]!.path, '/download/');
});

Deno.test('ignores bots without storing anything', async () => {
  const { store, visits } = fakeStore();
  const bot = event(VIEW, { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' });
  assertEquals((await handleTrackRequest(bot, deps({ store }))).status, 204);
  assertEquals(
    (await handleTrackRequest(event(VIEW, { 'User-Agent': '' }), deps({ store }))).status,
    204,
  );
  assertEquals(visits.length, 0);
});

Deno.test('rejects bad input, other methods and unknown origins', async () => {
  const { store, visits } = fakeStore();
  const run = (req: Request) => handleTrackRequest(req, deps({ store }));
  assertEquals((await run(event('not json'))).status, 400);
  assertEquals((await run(event({ ...VIEW, kind: 'purchase' }))).status, 400);
  assertEquals((await run(event({ ...VIEW, path: '/<script>' }))).status, 400);
  assertEquals((await run(event({ ...VIEW, locale: 'fr' }))).status, 400);
  assertEquals((await run(new Request('http://local', { headers: { Origin: SITE } }))).status, 405);
  assertEquals((await run(event(VIEW, { Origin: 'https://spam.example' }))).status, 403);
  assertEquals(visits.length, 0);
});

Deno.test('answers the CORS preflight and allows any origin when none are configured', async () => {
  const preflight = new Request('http://local', { method: 'OPTIONS', headers: { Origin: SITE } });
  const response = await handleTrackRequest(preflight, deps());
  assertEquals(response.status, 204);
  assertEquals(response.headers.get('Access-Control-Allow-Methods'), 'POST, OPTIONS');
  const open = await handleTrackRequest(
    event(VIEW, { Origin: 'http://localhost:3000' }),
    deps({ allowedOrigins: [] }),
  );
  assertEquals(open.status, 204);
  assertEquals(open.headers.get('Access-Control-Allow-Origin'), '*');
});

Deno.test('reports store failures by code only', async () => {
  const codes: string[] = [];
  const response = await handleTrackRequest(
    event(VIEW),
    deps({
      store: { record: () => Promise.reject(new Error('db down 203.0.113.7')) },
      reportError: (code) => codes.push(code),
    }),
  );
  assertEquals(response.status, 500);
  assertEquals(codes, ['track_record_failed']);
});

Deno.test('refuses to hash without a secret', async () => {
  const codes: string[] = [];
  const response = await handleTrackRequest(
    event(VIEW),
    deps({ secret: '', reportError: (code) => codes.push(code) }),
  );
  assertEquals(response.status, 503);
  assertEquals(codes, ['track_missing_secret']);
});
