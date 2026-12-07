// Payment provider webhooks (ADR-008): https://<project>.supabase.co/functions/v1/billing-webhook/<provider>,
// e.g. /billing-webhook/stripe. Public (providers cannot sign in), so it is deployed with
// --no-verify-jwt; every request must carry the provider's signature instead.
import { createClient } from '@supabase/supabase-js';

import { providersFromEnv } from '../_shared/billing/providers.ts';
import { createSupabaseBillingStore } from '../_shared/billing/store.ts';
import { handleWebhookRequest } from './handler.ts';

const env = (name: string) => Deno.env.get(name) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const store = createSupabaseBillingStore(admin);
const providers = providersFromEnv(env, store, Date.now);

Deno.serve((req) =>
  handleWebhookRequest(req, {
    providers,
    store,
    reportError: (code) => console.error(JSON.stringify({ fn: 'billing-webhook', code })),
  }),
);
