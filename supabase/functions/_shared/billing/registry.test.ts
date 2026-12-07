import { assertEquals, assertThrows } from '@std/assert';

import { providersFromEnv } from './providers.ts';
import type { PaymentProvider } from './provider.ts';
import { createProviderRegistry } from './registry.ts';
import type { BillingLookups } from './store.ts';

const lookups: BillingLookups = {
  planForPrice: async () => null,
  userForCustomer: async () => null,
};

const provider = (id: string) => ({ id }) as PaymentProvider;

Deno.test('finds providers by id and refuses two with one id', () => {
  const registry = createProviderRegistry([provider('stripe'), provider('safepay')]);
  assertEquals(registry.get('safepay')?.id, 'safepay');
  assertEquals(registry.get('paypal'), null);
  assertEquals(registry.ids, ['stripe', 'safepay']);
  assertThrows(() => createProviderRegistry([provider('stripe'), provider('stripe')]));
});

Deno.test('a provider is on only when its keys are set', () => {
  const none = providersFromEnv(() => '', lookups, Date.now);
  assertEquals(none.ids, []);
  const env: Record<string, string> = {
    STRIPE_SECRET_KEY: 'sk_test_1',
    STRIPE_WEBHOOK_SECRET: 'whsec_1',
  };
  const stripe = providersFromEnv((name) => env[name] ?? '', lookups, Date.now);
  assertEquals(stripe.ids, ['stripe']);
  assertEquals(typeof stripe.get('stripe')?.cancelNow, 'function');
});
