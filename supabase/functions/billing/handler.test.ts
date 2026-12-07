import { assertEquals } from '@std/assert';
import type { BillingUpdate, SubscriptionSnapshot } from '@fitness/core';

import type { CheckoutInput, ManageInput, PaymentProvider } from '../_shared/billing/provider.ts';
import { createProviderRegistry } from '../_shared/billing/registry.ts';
import type { BillingStore, SubscriptionSummary } from '../_shared/billing/store.ts';
import { handleBillingRequest, type BillingDeps } from './handler.ts';

const USER = '00000000-0000-4000-8000-00000000000a';
const NOW = Date.parse('2026-12-06T10:00:00Z');
const RETURN_URL = 'https://site.test/pro/done/';

const cancelled = (id: string): SubscriptionSnapshot => ({
  provider: 'stripe',
  providerSubscriptionId: id,
  planId: 'pro_monthly',
  status: 'expired',
  willRenew: false,
  startedAt: NOW - 1000,
  periodEndsAt: NOW,
  graceEndsAt: null,
  nextPlanId: null,
  nextChangeAt: null,
  isTest: true,
  eventAt: NOW,
});

function fakeProvider(id = 'stripe', canCancel = true) {
  const checkouts: CheckoutInput[] = [];
  const manages: ManageInput[] = [];
  const cancels: string[] = [];
  let customers = 0;
  const provider: PaymentProvider = {
    id,
    createCustomer: async () => `cus_${++customers}`,
    createCheckout: async (input) => {
      checkouts.push(input);
      return 'https://checkout.stripe.com/c/pay/cs_1';
    },
    createManageLink: async (input) => {
      manages.push(input);
      return 'https://billing.stripe.com/p/session/1';
    },
    cancelNow: canCancel
      ? async (subscriptionId) => {
          cancels.push(subscriptionId);
          return cancelled(subscriptionId);
        }
      : undefined,
    parseWebhook: async () => null,
  };
  return { provider, checkouts, manages, cancels };
}

function fakeStore(subscriptions: SubscriptionSummary[] = [], customer: string | null = null) {
  const recorded: BillingUpdate[] = [];
  const saved: string[] = [];
  let storedCustomer = customer;
  const store: BillingStore = {
    subscriptions: async () => subscriptions,
    activePriceId: async (_provider, planId) => (planId === 'pro_monthly' ? 'price_monthly' : null),
    planForPrice: async () => null,
    customerFor: async () => storedCustomer,
    saveCustomer: async (_userId, _provider, customerId) => {
      saved.push(customerId);
      storedCustomer ??= customerId;
    },
    userForCustomer: async () => null,
    trialDays: async () => 7,
    record: async (update) => {
      recorded.push(update);
      return 'saved';
    },
  };
  return { store, recorded, saved };
}

const deps = (overrides: Partial<BillingDeps> = {}): BillingDeps => ({
  authenticate: async (header) => (header === 'Bearer good' ? USER : null),
  providers: createProviderRegistry([fakeProvider().provider]),
  store: fakeStore().store,
  returnUrl: RETURN_URL,
  now: () => NOW,
  reportError: () => {},
  ...overrides,
});

const send = (body: unknown, auth = 'Bearer good') =>
  new Request('http://local/billing', {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const CHECKOUT = { action: 'checkout', planId: 'pro_monthly', provider: 'stripe', locale: 'en' };
const errorCode = async (response: Response) => (await response.json()).error.code as string;

const plan = (state: SubscriptionSummary['state'], isRenewing = true): SubscriptionSummary => ({
  provider: 'stripe',
  providerSubscriptionId: `sub_${state}`,
  state,
  isRenewing,
});

Deno.test('rejects missing auth, bad input and other methods', async () => {
  assertEquals((await handleBillingRequest(send(CHECKOUT, 'Bearer bad'), deps())).status, 401);
  assertEquals((await handleBillingRequest(send({ action: 'refund' }), deps())).status, 400);
  assertEquals((await handleBillingRequest(new Request('http://local'), deps())).status, 405);
  const preflight = new Request('http://local', { method: 'OPTIONS' });
  assertEquals((await handleBillingRequest(preflight, deps())).status, 200);
});

Deno.test('checkout makes a customer once and offers the trial to newcomers', async () => {
  const stripe = fakeProvider();
  const { store, saved } = fakeStore();
  const response = await handleBillingRequest(
    send(CHECKOUT),
    deps({ providers: createProviderRegistry([stripe.provider]), store }),
  );
  assertEquals(response.status, 200);
  assertEquals((await response.json()).data.url, 'https://checkout.stripe.com/c/pay/cs_1');
  assertEquals(saved, ['cus_1']);
  assertEquals(stripe.checkouts[0], {
    userId: USER,
    customerId: 'cus_1',
    planId: 'pro_monthly',
    providerPriceId: 'price_monthly',
    trialDays: 7,
    locale: 'en',
    successUrl: `${RETURN_URL}?result=success&lang=en`,
    cancelUrl: `${RETURN_URL}?result=cancelled&lang=en`,
  });
});

Deno.test('checkout reuses the customer and gives no second trial', async () => {
  const stripe = fakeProvider();
  const { store, saved } = fakeStore([plan('expired', false)], 'cus_old');
  await handleBillingRequest(
    send(CHECKOUT),
    deps({ providers: createProviderRegistry([stripe.provider]), store }),
  );
  assertEquals(saved, []);
  assertEquals([stripe.checkouts[0]?.customerId, stripe.checkouts[0]?.trialDays], ['cus_old', 0]);
});

Deno.test('checkout refuses a second plan: manage the first instead', async () => {
  for (const state of ['trial', 'active', 'cancelled', 'grace', 'on_hold', 'paused'] as const) {
    const response = await handleBillingRequest(
      send(CHECKOUT),
      deps({ store: fakeStore([plan(state)]).store }),
    );
    assertEquals([response.status, await errorCode(response)], [409, 'conflict']);
  }
  const pending = await handleBillingRequest(
    send(CHECKOUT),
    deps({ store: fakeStore([plan('pending')]).store }),
  );
  assertEquals(pending.status, 200);
});

Deno.test('until payments are set up, checkout says unavailable', async () => {
  const noProvider = await handleBillingRequest(
    send(CHECKOUT),
    deps({ providers: createProviderRegistry([]) }),
  );
  assertEquals([noProvider.status, await errorCode(noProvider)], [503, 'unavailable']);
  const noReturn = await handleBillingRequest(send(CHECKOUT), deps({ returnUrl: '' }));
  assertEquals(await errorCode(noReturn), 'unavailable');
  const noPrice = await handleBillingRequest(send({ ...CHECKOUT, planId: 'pro_yearly' }), deps());
  assertEquals(await errorCode(noPrice), 'unavailable');
});

Deno.test('manage opens the provider page for the plan that matters most', async () => {
  const stripe = fakeProvider();
  const response = await handleBillingRequest(
    send({ action: 'manage', locale: 'ur' }),
    deps({
      providers: createProviderRegistry([stripe.provider]),
      store: fakeStore([plan('active')], 'cus_1').store,
    }),
  );
  assertEquals((await response.json()).data.url, 'https://billing.stripe.com/p/session/1');
  assertEquals(stripe.manages[0], {
    customerId: 'cus_1',
    returnUrl: `${RETURN_URL}?result=manage&lang=ur`,
    locale: 'ur',
  });
  const none = await handleBillingRequest(send({ action: 'manage', locale: 'en' }), deps());
  assertEquals([none.status, await errorCode(none)], [404, 'not_found']);
});

Deno.test('before deletion every renewing plan is cancelled and recorded', async () => {
  const stripe = fakeProvider();
  const { store, recorded } = fakeStore([plan('active'), plan('expired', false)]);
  const response = await handleBillingRequest(
    send({ action: 'cancel_for_deletion' }),
    deps({ providers: createProviderRegistry([stripe.provider]), store }),
  );
  assertEquals((await response.json()).data, { cancelled: 1 });
  assertEquals(stripe.cancels, ['sub_active']);
  assertEquals(recorded[0]?.subscription?.willRenew, false);
  assertEquals(recorded[0]?.event.id, 'stripe:cancel_for_deletion:sub_active');
  assertEquals(recorded[0]?.event.type, 'app.cancel_for_deletion');
});

Deno.test('a plan only the store can cancel sends the person there', async () => {
  const store = fakeStore([{ ...plan('active'), provider: 'google_play' }]).store;
  const play = fakeProvider('google_play', false);
  const response = await handleBillingRequest(
    send({ action: 'cancel_for_deletion' }),
    deps({ providers: createProviderRegistry([play.provider]), store }),
  );
  assertEquals([response.status, await errorCode(response)], [409, 'manage_in_store']);
});

Deno.test('failures return a typed 500 and report only a code', async () => {
  let reported = '';
  const { store } = fakeStore();
  const broken = { ...store, subscriptions: () => Promise.reject(new TypeError('db down')) };
  const response = await handleBillingRequest(
    send(CHECKOUT),
    deps({ store: broken, reportError: (code) => (reported = code) }),
  );
  assertEquals([response.status, await errorCode(response)], [500, 'unknown']);
  assertEquals(reported, 'billing_checkout_failed:TypeError');
});
