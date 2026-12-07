// The payment providers this deployment can use: each is on when its keys are set
// (`supabase secrets set`, docs/PAYMENTS.md). To add a provider, implement PaymentProvider in
// its own folder next to stripe/ and register it here; nothing else changes.
import type { PaymentProvider } from './provider.ts';
import { createProviderRegistry, type ProviderRegistry } from './registry.ts';
import type { BillingLookups } from './store.ts';
import { createStripeClient } from './stripe/client.ts';
import { createStripeProvider } from './stripe/provider.ts';

export function providersFromEnv(
  env: (name: string) => string,
  lookups: BillingLookups,
  now: () => number,
): ProviderRegistry {
  const providers: PaymentProvider[] = [];
  const stripeKey = env('STRIPE_SECRET_KEY');
  if (stripeKey) {
    providers.push(
      createStripeProvider({
        client: createStripeClient({ secretKey: stripeKey }),
        webhookSecret: env('STRIPE_WEBHOOK_SECRET'),
        lookups,
        now,
      }),
    );
  }
  return createProviderRegistry(providers);
}
