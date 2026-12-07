import { billingEventId, type BillingEventRecord } from '@fitness/core';

import {
  billingRequestSchema,
  type BillingErrorCode,
  type BillingRequest,
} from '../../../packages/api/src/billing.ts';
import type { PaymentProvider } from '../_shared/billing/provider.ts';
import type { ProviderRegistry } from '../_shared/billing/registry.ts';
import type { BillingStore, SubscriptionSummary } from '../_shared/billing/store.ts';

export interface BillingDeps {
  /** Verifies the caller's JWT; null when missing or invalid. */
  authenticate(authorization: string | null): Promise<string | null>;
  providers: ProviderRegistry;
  store: BillingStore;
  /** https page providers send people back to (the site's /pro/done/); empty = not set up. */
  returnUrl: string;
  now(): number;
  /** Error reporting without personal data: a code, never ids or messages. */
  reportError(code: string): void;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });

const ok = (data: unknown) => json(200, { data });
const fail = (status: number, code: BillingErrorCode, message: string) =>
  json(status, { error: { code, message } });

const NOT_SET_UP = () => fail(503, 'unavailable', 'Payments are not set up yet');

/** States where the person already has a plan to manage, so a new checkout would double up. */
const hasPlan = (subscription: SubscriptionSummary) =>
  subscription.state !== 'expired' && subscription.state !== 'pending';

/** The site's return page, told what happened and the language to show it in. */
const returnLink = (base: string, result: 'success' | 'cancelled' | 'manage', locale: string) => {
  const url = new URL(base);
  url.searchParams.set('result', result);
  url.searchParams.set('lang', locale);
  return url.toString();
};

async function customerFor(deps: BillingDeps, provider: PaymentProvider, userId: string) {
  const stored = await deps.store.customerFor(userId, provider.id);
  if (stored) return stored;
  const created = await provider.createCustomer(userId);
  await deps.store.saveCustomer(userId, provider.id, created);
  // If another request stored one first, use that one.
  return (await deps.store.customerFor(userId, provider.id)) ?? created;
}

async function checkout(
  deps: BillingDeps,
  userId: string,
  request: Extract<BillingRequest, { action: 'checkout' }>,
) {
  const provider = deps.providers.get(request.provider);
  if (!provider || !deps.returnUrl) return NOT_SET_UP();
  const subscriptions = await deps.store.subscriptions(userId);
  if (subscriptions.some(hasPlan)) {
    return fail(409, 'conflict', 'You already have a plan. Manage it instead');
  }
  const priceId = await deps.store.activePriceId(provider.id, request.planId);
  if (!priceId) return fail(503, 'unavailable', 'This plan is not on sale yet');
  const url = await provider.createCheckout({
    userId,
    customerId: await customerFor(deps, provider, userId),
    planId: request.planId,
    providerPriceId: priceId,
    trialDays: subscriptions.length === 0 ? await deps.store.trialDays() : 0,
    locale: request.locale,
    successUrl: returnLink(deps.returnUrl, 'success', request.locale),
    cancelUrl: returnLink(deps.returnUrl, 'cancelled', request.locale),
  });
  return ok({ url });
}

async function manage(
  deps: BillingDeps,
  userId: string,
  request: Extract<BillingRequest, { action: 'manage' }>,
) {
  const [main] = await deps.store.subscriptions(userId);
  if (!main) return fail(404, 'not_found', 'There is no plan to manage');
  const provider = deps.providers.get(main.provider);
  if (!provider || !deps.returnUrl) return NOT_SET_UP();
  const customerId = await deps.store.customerFor(userId, provider.id);
  if (!customerId) return fail(404, 'not_found', 'There is no plan to manage');
  const url = await provider.createManageLink({
    customerId,
    returnUrl: returnLink(deps.returnUrl, 'manage', request.locale),
    locale: request.locale,
  });
  return ok({ url });
}

const cancelEvent = (
  userId: string,
  subscription: SubscriptionSummary,
  at: number,
): Omit<BillingEventRecord, 'planId' | 'isTest'> => ({
  id: billingEventId(
    subscription.provider,
    `cancel_for_deletion:${subscription.providerSubscriptionId}`,
  ),
  provider: subscription.provider,
  type: 'app.cancel_for_deletion',
  kind: 'status',
  userId,
  providerSubscriptionId: subscription.providerSubscriptionId,
  amount: null,
  currency: null,
  countryCode: null,
  occurredAt: at,
});

const cancellerOf = (provider: PaymentProvider | null) =>
  provider?.cancelNow?.bind(provider) ?? null;

/** Stops every plan that would charge again, so the account can be deleted. */
async function cancelForDeletion(deps: BillingDeps, userId: string) {
  const renewing = (await deps.store.subscriptions(userId)).filter((s) => s.isRenewing);
  const plans = renewing.map((subscription) => ({
    subscription,
    provider: deps.providers.get(subscription.provider),
  }));
  if (plans.some((plan) => plan.provider === null)) return NOT_SET_UP();
  const cancellable = plans.flatMap(({ subscription, provider }) => {
    const cancelNow = cancellerOf(provider);
    return cancelNow ? [{ subscription, cancelNow }] : [];
  });
  if (cancellable.length < plans.length) {
    return fail(409, 'manage_in_store', 'Cancel the plan in the store you bought it from');
  }
  for (const { subscription, cancelNow } of cancellable) {
    const snapshot = await cancelNow(subscription.providerSubscriptionId);
    await deps.store.record({
      event: {
        ...cancelEvent(userId, subscription, deps.now()),
        planId: snapshot.planId,
        isTest: snapshot.isTest,
      },
      subscription: snapshot,
    });
  }
  return ok({ cancelled: renewing.length });
}

export async function handleBillingRequest(req: Request, deps: BillingDeps): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return fail(405, 'validation', 'POST only');
  let action = 'request';
  try {
    const userId = await deps.authenticate(req.headers.get('Authorization'));
    if (!userId) return fail(401, 'auth', 'Sign in to manage your plan');
    const parsed = billingRequestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(400, 'validation', 'Invalid billing request');
    const request = parsed.data;
    action = request.action;
    if (request.action === 'checkout') return await checkout(deps, userId, request);
    if (request.action === 'manage') return await manage(deps, userId, request);
    return await cancelForDeletion(deps, userId);
  } catch (error) {
    // The error's name only (e.g. StripeApiError): messages can carry ids.
    deps.reportError(`billing_${action}_failed:${error instanceof Error ? error.name : 'unknown'}`);
    return fail(500, 'unknown', 'Something went wrong');
  }
}
