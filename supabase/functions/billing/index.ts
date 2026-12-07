// Pro plans for the app (ADR-008): a hosted checkout for a new plan, the provider's page to
// manage one, and cancelling before an account is deleted. Payment keys live only here and in
// billing-webhook. Until a provider's keys and BILLING_RETURN_URL are set it answers
// "unavailable", so the app can ship before payments are switched on (docs/PAYMENTS.md).
import { createClient } from '@supabase/supabase-js';

import { providersFromEnv } from '../_shared/billing/providers.ts';
import { createSupabaseBillingStore } from '../_shared/billing/store.ts';
import { handleBillingRequest } from './handler.ts';

const env = (name: string) => Deno.env.get(name) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const store = createSupabaseBillingStore(admin);
const providers = providersFromEnv(env, store, Date.now);

Deno.serve((req) =>
  handleBillingRequest(req, {
    async authenticate(authorization) {
      const token = authorization?.replace(/^Bearer\s+/i, '');
      if (!token) return null;
      const { data, error } = await admin.auth.getUser(token);
      return error ? null : (data.user?.id ?? null);
    },
    providers,
    store,
    returnUrl: env('BILLING_RETURN_URL'),
    now: Date.now,
    reportError: (code) => console.error(JSON.stringify({ fn: 'billing', code })),
  }),
);
