import { assert, assertEquals, assertRejects } from '@std/assert';
import type { BillingUpdate } from '@fitness/core';

import { WebhookSignatureError } from '../provider.ts';
import type { BillingLookups } from '../store.ts';
import { StripeApiError, type FormParams, type StripeClient } from './client.ts';
import { event, invoice, NOW, NOW_SEC, subscription, USER } from './fixtures.ts';
import { createStripeProvider } from './provider.ts';

const SECRET = 'whsec_test_provider';
const encoder = new TextEncoder();

interface Call {
  readonly method: 'GET' | 'POST' | 'DELETE';
  readonly path: string;
  readonly params?: FormParams;
  readonly idempotencyKey?: string;
}

/** Answers by "METHOD path"; an Error answer is thrown. */
function fakeStripe(routes: Record<string, unknown>) {
  const calls: Call[] = [];
  const answer = (call: Call) => {
    calls.push(call);
    const key = `${call.method} ${call.path}`;
    if (!(key in routes)) throw new Error(`unexpected ${key}`);
    const response = routes[key];
    if (response instanceof Error) throw response;
    return Promise.resolve(response);
  };
  const client: StripeClient = {
    get: (path, params) => answer({ method: 'GET', path, params }),
    post: (path, params, idempotencyKey) =>
      answer({ method: 'POST', path, params, idempotencyKey }),
    del: (path) => answer({ method: 'DELETE', path }),
  };
  return { client, calls };
}

const PLANS: Record<string, 'pro_monthly' | 'pro_yearly'> = {
  price_monthly: 'pro_monthly',
  price_yearly: 'pro_yearly',
};
const lookups: BillingLookups = {
  planForPrice: async (_provider, priceId) => PLANS[priceId] ?? null,
  userForCustomer: async (_provider, customerId) => (customerId === 'cus_1QxA' ? USER : null),
};

const providerWith = (routes: Record<string, unknown>) => {
  const { client, calls } = fakeStripe(routes);
  return {
    provider: createStripeProvider({ client, webhookSecret: SECRET, lookups, now: () => NOW }),
    calls,
  };
};

async function signed(body: unknown, secret = SECRET) {
  const rawBody = JSON.stringify(body);
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, encoder.encode(`${NOW_SEC}.${rawBody}`)),
  );
  const hex = [...mac].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return { headers: new Headers({ 'Stripe-Signature': `t=${NOW_SEC},v1=${hex}` }), rawBody };
}

const READ_SUB = 'GET /v1/subscriptions/sub_1QxA';

async function webhook(body: unknown, routes: Record<string, unknown>) {
  const { provider, calls } = providerWith(routes);
  const update = await provider.parseWebhook(await signed(body));
  return { update, calls };
}

const updateOf = (result: { update: BillingUpdate | null }) => {
  assert(result.update);
  return result.update;
};

Deno.test('creates one customer per person, safe to retry', async () => {
  const { provider, calls } = providerWith({ 'POST /v1/customers': { id: 'cus_new' } });
  assertEquals(await provider.createCustomer(USER), 'cus_new');
  assertEquals(calls[0], {
    method: 'POST',
    path: '/v1/customers',
    params: { metadata: { user_id: USER } },
    idempotencyKey: `customer-${USER}`,
  });
});

Deno.test('checkout: one plan, the person tagged, a trial only when offered', async () => {
  const { provider, calls } = providerWith({
    'POST /v1/checkout/sessions': { id: 'cs_1', url: 'https://checkout.stripe.com/c/pay/cs_1' },
  });
  const input = {
    userId: USER,
    customerId: 'cus_1QxA',
    planId: 'pro_yearly',
    providerPriceId: 'price_yearly',
    trialDays: 7,
    locale: 'ur',
    successUrl: 'https://site.test/pro/done/?result=success',
    cancelUrl: 'https://site.test/pro/done/?result=cancelled',
  } as const;
  assertEquals(await provider.createCheckout(input), 'https://checkout.stripe.com/c/pay/cs_1');
  assertEquals(calls[0]?.params, {
    mode: 'subscription',
    customer: 'cus_1QxA',
    client_reference_id: USER,
    line_items: [{ price: 'price_yearly', quantity: 1 }],
    subscription_data: { metadata: { user_id: USER, plan_id: 'pro_yearly' }, trial_period_days: 7 },
    metadata: { user_id: USER },
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    locale: 'auto',
    origin_context: 'mobile_app',
  });
  await provider.createCheckout({ ...input, trialDays: 0, locale: 'en' });
  const second = calls[1]?.params as {
    subscription_data: { trial_period_days?: number };
    locale: string;
  };
  assertEquals(second.subscription_data.trial_period_days, undefined);
  assertEquals(second.locale, 'en');
});

Deno.test('manage opens the customer portal', async () => {
  const { provider, calls } = providerWith({
    'POST /v1/billing_portal/sessions': { url: 'https://billing.stripe.com/p/session/1' },
  });
  const url = await provider.createManageLink({
    customerId: 'cus_1QxA',
    returnUrl: 'https://site.test/pro/done/?result=manage',
    locale: 'en',
  });
  assertEquals(url, 'https://billing.stripe.com/p/session/1');
  assertEquals(calls[0]?.params, {
    customer: 'cus_1QxA',
    return_url: 'https://site.test/pro/done/?result=manage',
    locale: 'en',
  });
});

Deno.test('cancelling for account deletion stops the plan now, once', async () => {
  const { provider, calls } = providerWith({
    [READ_SUB]: subscription(),
    'DELETE /v1/subscriptions/sub_1QxA': subscription({ status: 'canceled' }),
  });
  const snapshot = await provider.cancelNow?.('sub_1QxA');
  assertEquals([snapshot?.status, snapshot?.willRenew], ['expired', false]);
  assertEquals(
    calls.map((c) => c.method),
    ['GET', 'DELETE'],
  );

  const again = providerWith({ [READ_SUB]: subscription({ status: 'canceled' }) });
  assertEquals((await again.provider.cancelNow?.('sub_1QxA'))?.status, 'expired');
  assertEquals(again.calls.length, 1);
});

Deno.test('webhooks without a valid signature are refused', async () => {
  const { provider } = providerWith({});
  const body = event('customer.subscription.updated', subscription());
  await assertRejects(
    async () => provider.parseWebhook(await signed(body, 'whsec_someone_else')),
    WebhookSignatureError,
  );
  await assertRejects(
    () => provider.parseWebhook({ headers: new Headers(), rawBody: JSON.stringify(body) }),
    WebhookSignatureError,
  );
});

Deno.test('a subscription event saves the subscription as Stripe has it now', async () => {
  // The event carries an old state; the fresh read says cancelled at the period end.
  const result = await webhook(event('customer.subscription.updated', subscription()), {
    [READ_SUB]: subscription({ cancel_at_period_end: true }),
  });
  const update = updateOf(result);
  assertEquals(result.calls[0]?.params, { expand: ['schedule'] });
  assertEquals(update.subscription?.willRenew, false);
  assertEquals(update.subscription?.eventAt, NOW);
  assertEquals(update.event, {
    id: 'stripe:evt_1QxA',
    provider: 'stripe',
    type: 'customer.subscription.updated',
    kind: 'status',
    userId: USER,
    providerSubscriptionId: 'sub_1QxA',
    planId: 'pro_monthly',
    amount: null,
    currency: null,
    countryCode: null,
    isTest: true,
    occurredAt: (NOW_SEC - 5) * 1000,
  });
});

Deno.test('a first payment is money in, with the plan and country', async () => {
  const paid = invoice({ billing_reason: 'subscription_create' });
  const update = updateOf(
    await webhook(event('invoice.paid', paid), { [READ_SUB]: subscription() }),
  );
  assertEquals(update.event.kind, 'first_payment');
  assertEquals(
    [update.event.amount, update.event.currency, update.event.countryCode],
    [499, 'PKR', 'PK'],
  );
  assertEquals(update.event.planId, 'pro_monthly');
  assertEquals(update.subscription?.status, 'active');
});

Deno.test('a failed renewal puts the plan in grace', async () => {
  const update = updateOf(
    await webhook(event('invoice.payment_failed', invoice({ amount_paid: 0 })), {
      [READ_SUB]: subscription({ status: 'past_due' }),
    }),
  );
  assertEquals(update.event.kind, 'payment_failed');
  assertEquals(update.event.amount, null);
  assertEquals(update.subscription?.status, 'grace');
});

Deno.test('a refund takes the money off and finds the person through the charge', async () => {
  const refund = { id: 're_1', object: 'refund', amount: 49900, currency: 'pkr', charge: 'ch_1' };
  const update = updateOf(
    await webhook(event('refund.created', refund), {
      'GET /v1/charges/ch_1': { id: 'ch_1', customer: 'cus_1QxA' },
    }),
  );
  assertEquals(
    [update.event.kind, update.event.amount, update.event.userId],
    ['refund', -499, USER],
  );
  assertEquals(update.subscription, null);
  const failed = updateOf(
    await webhook(event('refund.failed', refund), {
      'GET /v1/charges/ch_1': { id: 'ch_1', customer: null },
    }),
  );
  assertEquals([failed.event.amount, failed.event.userId], [499, null]);
});

Deno.test('checkout completion unlocks Pro at once, finding the person by reference', async () => {
  const session = {
    id: 'cs_1',
    object: 'checkout.session',
    mode: 'subscription',
    subscription: 'sub_1QxA',
    customer: 'cus_unknown',
    client_reference_id: USER,
  };
  const update = updateOf(
    await webhook(event('checkout.session.completed', session), {
      [READ_SUB]: subscription({ status: 'trialing', metadata: {}, customer: 'cus_unknown' }),
    }),
  );
  assertEquals([update.event.userId, update.subscription?.status], [USER, 'trial']);
  const payment = await webhook(
    event('checkout.session.completed', { ...session, mode: 'payment' }),
    {},
  );
  assertEquals(payment.update, null);
});

Deno.test('a scheduled downgrade is saved as the next plan', async () => {
  const renewal = NOW_SEC + 20 * 86_400;
  const yearly = subscription({
    items: {
      data: [
        {
          price: { id: 'price_yearly' },
          current_period_start: NOW_SEC,
          current_period_end: renewal,
        },
      ],
    },
    schedule: {
      id: 'sub_sched_1',
      phases: [
        { start_date: NOW_SEC, items: [{ price: 'price_yearly' }] },
        { start_date: renewal, items: [{ price: 'price_monthly' }] },
      ],
    },
  });
  const update = updateOf(
    await webhook(event('customer.subscription.updated', yearly), { [READ_SUB]: yearly }),
  );
  assertEquals(
    [
      update.subscription?.planId,
      update.subscription?.nextPlanId,
      update.subscription?.nextChangeAt,
    ],
    ['pro_yearly', 'pro_monthly', renewal * 1000],
  );
});

Deno.test('events we do not use, and subscriptions Stripe no longer has', async () => {
  assertEquals((await webhook(event('customer.created', { id: 'cus_1' }), {})).update, null);
  const gone = updateOf(
    await webhook(event('customer.subscription.deleted', subscription()), {
      [READ_SUB]: new StripeApiError(404, 'invalid_request_error', 'resource_missing'),
    }),
  );
  assertEquals(
    [gone.subscription, gone.event.userId, gone.event.providerSubscriptionId],
    [null, null, 'sub_1QxA'],
  );
  // One-off invoices are not Pro payments.
  assertEquals((await webhook(event('invoice.paid', invoice({ parent: null })), {})).update, null);
});

Deno.test('Stripe outages surface so the webhook is retried', async () => {
  const { provider } = providerWith({ [READ_SUB]: new StripeApiError(500, 'api_error', null) });
  await assertRejects(
    async () =>
      provider.parseWebhook(await signed(event('customer.subscription.updated', subscription()))),
    StripeApiError,
  );
});
