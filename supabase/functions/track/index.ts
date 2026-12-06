// Traffic analytics for the marketing site (ADR-007). Public endpoint (verify_jwt = false):
// the site has no signed-in visitors. It stores coarse, anonymous counts only; the IP address
// is used in memory for country/city and the daily visitor hash, then dropped.
//
// Secrets: TRACK_SALT_SECRET (falls back to the service-role key), IPINFO_TOKEN (optional:
// more country/city lookups a day than ipinfo.io allows without one), TRACK_ALLOWED_ORIGINS (comma separated,
// e.g. "https://pulsepeak.app,https://www.pulsepeak.app"; empty allows any origin).
import { createClient } from '@supabase/supabase-js';

import { createGeoLookup } from './geo.ts';
import { handleTrackRequest } from './handler.ts';
import { createSupabaseTrackStore } from './store.ts';

const env = (name: string) => Deno.env.get(name) ?? '';
const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');
const admin = createClient(env('SUPABASE_URL'), serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const allowedOrigins = env('TRACK_ALLOWED_ORIGINS')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

Deno.serve((req) =>
  handleTrackRequest(req, {
    store: createSupabaseTrackStore(admin),
    geo: createGeoLookup(env('IPINFO_TOKEN')),
    now: Date.now,
    secret: env('TRACK_SALT_SECRET') || serviceKey,
    allowedOrigins,
    reportError: (code) => console.error(JSON.stringify({ fn: 'track', code })),
  }),
);
