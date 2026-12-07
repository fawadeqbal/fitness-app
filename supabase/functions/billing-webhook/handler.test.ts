import { assertEquals } from '@std/assert';
import type { BillingUpdate } from '@fitness/core';

import { WebhookSignatureError, type PaymentProvider } from '../_shared/billing/provider.ts';
import { createProviderRegistry } from '../_shared/billing/registry.ts';
import type { RecordOutcome } from '../_shared/billing/store.ts';
import { handleWebhookRequest, type WebhookDeps } from './handler.ts';

const UPDATE: BillingUpdate = {
  event: {
    id: 'stripe:evt_1',
    provider: 'stripe',
    type: 'invoice.paid',
    kind: 'renewal',
    userId: null,
    providerSubscriptionId: 'sub_1',
    planId: 'pro_monthly',
    amount: 499,
    currency: 'PKR',
    countryCode: null,
    isTest: true,
    occurredAt: Date.parse('2026-12-06T10:00:00Z'),
  },
  subscription: null,
};

const provider = (parse: PaymentProvider['parseWebhook']) =>
  ({ id: 'stripe', parseWebhook: parse }) as PaymentProvider;

function setup(parse: PaymentProvider['parseWebhook'], outcome: RecordOutcome = 'saved') {
  const recorded: BillingUpdate[] = [];
  const reported: string[] = [];
  const deps: WebhookDeps = {
    providers: createProviderRegistry([provider(parse)]),
    store: {
      record: async (update) => {
        recorded.push(update);
        return outcome;
      },
    },
    reportError: (code) => reported.push(code),
  };
  return { deps, recorded, reported };
}

const post = (path = '/billing-webhook/stripe', body = '{"id":"evt_1"}') =>
  new Request(`http://local${path}`, {
    method: 'POST',
    headers: { 'Stripe-Signature': 't=1,v1=abc' },
    body,
  });

Deno.test('stores what the provider says and answers 200', async () => {
  let seenBody = '';
  const { deps, recorded } = setup(async ({ rawBody, headers }) => {
    seenBody = rawBody;
    assertEquals(headers.get('stripe-signature'), 't=1,v1=abc');
    return UPDATE;
  });
  const response = await handleWebhookRequest(post(), deps);
  assertEquals(response.status, 200);
  assertEquals(await response.json(), { received: true, outcome: 'saved' });
  assertEquals(seenBody, '{"id":"evt_1"}');
  assertEquals(recorded, [UPDATE]);
});

Deno.test('repeats and events we do not use are still a 200, so they stop', async () => {
  const repeat = setup(async () => UPDATE, 'duplicate');
  assertEquals(await (await handleWebhookRequest(post(), repeat.deps)).json(), {
    received: true,
    outcome: 'duplicate',
  });
  const ignored = setup(async () => null);
  assertEquals(await (await handleWebhookRequest(post(), ignored.deps)).json(), {
    received: true,
    outcome: 'ignored',
  });
  assertEquals(ignored.recorded, []);
});

Deno.test('a bad signature is a 400 and nothing is stored', async () => {
  const { deps, recorded, reported } = setup(() => Promise.reject(new WebhookSignatureError()));
  assertEquals((await handleWebhookRequest(post(), deps)).status, 400);
  assertEquals(recorded, []);
  assertEquals(reported, ['webhook_signature:stripe']);
});

Deno.test('unknown providers and other methods are refused', async () => {
  const { deps } = setup(async () => UPDATE);
  assertEquals((await handleWebhookRequest(post('/billing-webhook/paypal'), deps)).status, 404);
  assertEquals((await handleWebhookRequest(post('/billing-webhook'), deps)).status, 404);
  const get = new Request('http://local/billing-webhook/stripe');
  assertEquals((await handleWebhookRequest(get, deps)).status, 405);
});

Deno.test('a failure is a 500 so the provider retries, reported without the payload', async () => {
  const { deps, reported } = setup(() => Promise.reject(new RangeError('boom sub_1')));
  assertEquals((await handleWebhookRequest(post(), deps)).status, 500);
  assertEquals(reported, ['webhook_failed:stripe:RangeError']);
});
