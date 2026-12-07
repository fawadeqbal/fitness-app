// Stripe events to provider-neutral billing updates. Events can arrive late, twice or out of
// order, so the subscription is always read fresh from Stripe rather than taken from the event:
// the database keeps the newest read, and a repeated event id changes nothing.
import {
  billingEventId,
  type BillingEventKind,
  type BillingUpdate,
  type SubscriptionSnapshot,
} from '@fitness/core';

import type { BillingLookups } from '../store.ts';
import {
  firstUserId,
  fromMinorUnits,
  invoiceCountry,
  invoiceSubscriptionId,
  paidInvoiceKind,
  STRIPE,
  toMs,
} from './mapping.ts';
import {
  stripeCheckoutSessionSchema,
  stripeCreatedSchema,
  stripeInvoiceSchema,
  stripeRefundSchema,
  type StripeEvent,
} from './objects.ts';

/** A subscription as Stripe has it now. */
export interface CurrentSubscription {
  readonly snapshot: SubscriptionSnapshot;
  readonly customerId: string;
  /** user_id from the subscription's metadata (set at checkout). */
  readonly metadataUserId: string | null;
}

export interface StripeWebhookDeps {
  /** null when Stripe no longer has it (deleted test data). */
  readSubscription(subscriptionId: string): Promise<CurrentSubscription | null>;
  /** The customer a charge was made to: refunds name only the charge. */
  chargeCustomer(chargeId: string): Promise<string | null>;
  readonly lookups: BillingLookups;
}

const SUBSCRIPTION_EVENTS: readonly string[] = [
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
];

/** The events to send to the webhook endpoint (docs/PAYMENTS.md). Others are ignored. */
export const STRIPE_WEBHOOK_EVENTS: readonly string[] = [
  'checkout.session.completed',
  ...SUBSCRIPTION_EVENTS,
  'invoice.paid',
  'invoice.payment_failed',
  'refund.created',
  'refund.failed',
];

interface Money {
  readonly amount: number | null;
  readonly currency: string | null;
}

const NO_MONEY: Money = { amount: null, currency: null };

/** sign -1 takes the money off (a refund). */
const money = (minorUnits: number, currency: string, sign = 1): Money => ({
  amount: sign * fromMinorUnits(minorUnits, currency),
  currency: currency.toUpperCase(),
});

async function userFor(
  deps: StripeWebhookDeps,
  current: CurrentSubscription | null,
  customerId: string | null,
  ...candidates: readonly (string | null | undefined)[]
): Promise<string | null> {
  const fromMetadata = firstUserId(current?.metadataUserId, ...candidates);
  if (fromMetadata) return fromMetadata;
  const customer = current?.customerId ?? customerId;
  return customer ? deps.lookups.userForCustomer(STRIPE, customer) : null;
}

interface UpdateParts {
  readonly kind: BillingEventKind;
  readonly userId: string | null;
  readonly current: CurrentSubscription | null;
  readonly subscriptionId: string | null;
  readonly money: Money;
  readonly countryCode: string | null;
}

function toUpdate(event: StripeEvent, parts: UpdateParts): BillingUpdate {
  const snapshot = parts.current?.snapshot ?? null;
  return {
    event: {
      id: billingEventId(STRIPE, event.id),
      provider: STRIPE,
      type: event.type,
      kind: parts.kind,
      userId: parts.userId,
      providerSubscriptionId: snapshot?.providerSubscriptionId ?? parts.subscriptionId,
      planId: snapshot?.planId ?? null,
      amount: parts.money.amount,
      currency: parts.money.currency,
      countryCode: parts.countryCode,
      isTest: !event.livemode,
      occurredAt: toMs(event.created),
    },
    subscription: snapshot,
  };
}

async function subscriptionChanged(
  event: StripeEvent,
  deps: StripeWebhookDeps,
  subscriptionId: string,
  customerId: string | null,
  referenceUserId: string | null,
): Promise<BillingUpdate> {
  const current = await deps.readSubscription(subscriptionId);
  const userId = await userFor(deps, current, customerId, referenceUserId);
  return toUpdate(event, {
    kind: 'status',
    userId,
    current,
    subscriptionId,
    money: NO_MONEY,
    countryCode: null,
  });
}

async function invoiceEvent(
  event: StripeEvent,
  deps: StripeWebhookDeps,
): Promise<BillingUpdate | null> {
  const invoice = stripeInvoiceSchema.parse(event.data.object);
  const subscriptionId = invoiceSubscriptionId(invoice);
  // Invoices that are not for a subscription are not Pro payments.
  if (!subscriptionId) return null;
  const current = await deps.readSubscription(subscriptionId);
  const metadataUserId = invoice.parent?.subscription_details?.metadata?.user_id;
  const userId = await userFor(deps, current, invoice.customer, metadataUserId);
  const isPaid = event.type === 'invoice.paid';
  const kind = isPaid ? paidInvoiceKind(invoice) : 'payment_failed';
  return toUpdate(event, {
    kind,
    userId,
    current,
    subscriptionId,
    money:
      isPaid && invoice.amount_paid > 0 ? money(invoice.amount_paid, invoice.currency) : NO_MONEY,
    countryCode: invoiceCountry(invoice),
  });
}

async function refundEvent(event: StripeEvent, deps: StripeWebhookDeps): Promise<BillingUpdate> {
  const refund = stripeRefundSchema.parse(event.data.object);
  const customerId = refund.charge ? await deps.chargeCustomer(refund.charge) : null;
  const userId = customerId ? await deps.lookups.userForCustomer(STRIPE, customerId) : null;
  // A refund takes money off; a refund that failed puts it back.
  const sign = event.type === 'refund.created' ? -1 : 1;
  return toUpdate(event, {
    kind: 'refund',
    userId,
    current: null,
    subscriptionId: null,
    money: money(refund.amount, refund.currency, sign),
    countryCode: null,
  });
}

/** What a verified Stripe event means for us; null for events that change nothing here. */
export async function toBillingUpdate(
  event: StripeEvent,
  deps: StripeWebhookDeps,
): Promise<BillingUpdate | null> {
  if (event.type === 'checkout.session.completed') {
    const session = stripeCheckoutSessionSchema.parse(event.data.object);
    if (session.mode !== 'subscription' || !session.subscription) return null;
    return subscriptionChanged(
      event,
      deps,
      session.subscription,
      session.customer,
      session.client_reference_id,
    );
  }
  if (SUBSCRIPTION_EVENTS.includes(event.type)) {
    const subscriptionId = stripeCreatedSchema.parse(event.data.object).id;
    return subscriptionChanged(event, deps, subscriptionId, null, null);
  }
  if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
    return invoiceEvent(event, deps);
  }
  if (event.type === 'refund.created' || event.type === 'refund.failed') {
    return refundEvent(event, deps);
  }
  return null;
}
