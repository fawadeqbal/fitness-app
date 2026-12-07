// Stripe's words to ours. Pure functions: everything they need is passed in.
import {
  graceEndFor,
  type BillingEventKind,
  type ProPlanId,
  type SubscriptionSnapshot,
  type SubscriptionStatus,
} from '@fitness/core';

import type { BillingLocale } from '../provider.ts';
import type { StripeInvoice, StripeSubscription, StripeSubscriptionStatus } from './objects.ts';

export const STRIPE = 'stripe';

const MS_PER_SEC = 1000;
export const toMs = (unixSeconds: number): number => unixSeconds * MS_PER_SEC;

/**
 * past_due: a renewal failed and Stripe is retrying the card (grace, Pro stays on).
 * unpaid: the retries ran out and the invoice is still open (on hold, no Pro).
 * paused: a trial ended without a card. incomplete: the first payment needs another step.
 */
export const SUBSCRIPTION_STATUS: Readonly<Record<StripeSubscriptionStatus, SubscriptionStatus>> = {
  incomplete: 'pending',
  incomplete_expired: 'expired',
  trialing: 'trial',
  active: 'active',
  past_due: 'grace',
  canceled: 'expired',
  unpaid: 'on_hold',
  paused: 'paused',
};

/** The current period in ms: per item since the basil API versions, on the subscription before. */
export function currentPeriod(sub: StripeSubscription): {
  readonly start: number;
  readonly end: number;
} {
  const starts = sub.items.data.flatMap((item) => item.current_period_start ?? []);
  const ends = sub.items.data.flatMap((item) => item.current_period_end ?? []);
  const start =
    starts.length > 0 ? Math.min(...starts) : (sub.current_period_start ?? sub.start_date);
  const end = ends.length > 0 ? Math.max(...ends) : (sub.current_period_end ?? start);
  return { start: toMs(start), end: toMs(end) };
}

/** The price the subscription charges: one item, the Pro plan. */
export const priceOf = (sub: StripeSubscription): string | null =>
  sub.items.data[0]?.price.id ?? null;

/** A change scheduled for later (a downgrade at renewal): the schedule's next phase. */
export function nextPhase(
  sub: StripeSubscription,
  at: number,
): { readonly priceId: string; readonly startsAt: number } | null {
  const schedule = sub.schedule;
  if (!schedule || typeof schedule === 'string') return null;
  const upcoming = schedule.phases
    .filter((phase) => toMs(phase.start_date) > at)
    .sort((a, b) => a.start_date - b.start_date)[0];
  const priceId = upcoming?.items[0]?.price;
  return upcoming && priceId ? { priceId, startsAt: toMs(upcoming.start_date) } : null;
}

export interface SnapshotPlans {
  readonly planId: ProPlanId | null;
  /** Only when it differs from planId. */
  readonly nextPlanId: ProPlanId | null;
  readonly nextChangeAt: number | null;
}

export function toSnapshot(
  sub: StripeSubscription,
  plans: SnapshotPlans,
  readAt: number,
): SubscriptionSnapshot {
  const status = SUBSCRIPTION_STATUS[sub.status];
  const period = currentPeriod(sub);
  const endsBeforeRenewal =
    sub.cancel_at_period_end || (sub.cancel_at !== null && toMs(sub.cancel_at) <= period.end);
  return {
    provider: STRIPE,
    providerSubscriptionId: sub.id,
    planId: plans.planId,
    status,
    willRenew: status !== 'expired' && !endsBeforeRenewal,
    startedAt: toMs(sub.start_date),
    periodEndsAt: period.end,
    // Stripe starts the new period when a renewal is due, so the unpaid period starts then.
    graceEndsAt: status === 'grace' ? graceEndFor(period.start) : null,
    nextPlanId: plans.nextPlanId,
    nextChangeAt: plans.nextPlanId === null ? null : plans.nextChangeAt,
    isTest: !sub.livemode,
    eventAt: readAt,
  };
}

/** The subscription an invoice is for: parent.subscription_details since basil, before that top level. */
export const invoiceSubscriptionId = (invoice: StripeInvoice): string | null =>
  invoice.parent?.subscription_details?.subscription ?? invoice.subscription ?? null;

/** A paid invoice, for the money history. Nothing paid (a trial start, a 100% coupon) is a status. */
export function paidInvoiceKind(invoice: StripeInvoice): BillingEventKind {
  if (invoice.amount_paid === 0) return 'status';
  if (invoice.billing_reason === 'subscription_create') return 'first_payment';
  if (invoice.billing_reason === 'subscription_update') return 'plan_change';
  return 'renewal';
}

// Stripe amounts are in the currency's smallest unit: https://docs.stripe.com/currencies
const ZERO_DECIMAL = new Set([
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'JPY',
  'KMF',
  'KRW',
  'MGA',
  'PYG',
  'RWF',
  'UGX',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
]);
const THREE_DECIMAL = new Set(['BHD', 'JOD', 'KWD', 'OMR', 'TND']);
const DECIMALS = { zero: 0, usual: 2, three: 3 } as const;

/** Rs 499.00 arrives as 49900; ¥500 as 500. */
export function fromMinorUnits(amount: number, currency: string): number {
  const code = currency.toUpperCase();
  const decimals = ZERO_DECIMAL.has(code)
    ? DECIMALS.zero
    : THREE_DECIMAL.has(code)
      ? DECIMALS.three
      : DECIMALS.usual;
  return amount / 10 ** decimals;
}

const COUNTRY_CODE = /^[A-Z]{2}$/;

export function invoiceCountry(invoice: StripeInvoice): string | null {
  const country = invoice.customer_address?.country?.toUpperCase() ?? null;
  return country && COUNTRY_CODE.test(country) ? country : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The first of these that is one of our user ids (we put it in Stripe metadata at checkout). */
export const firstUserId = (...candidates: readonly (string | null | undefined)[]): string | null =>
  candidates.find((value): value is string => typeof value === 'string' && UUID.test(value)) ??
  null;

/** Stripe's hosted pages have no Urdu, so they follow the browser's language instead. */
export const stripeLocale = (locale: BillingLocale): 'en' | 'auto' =>
  locale === 'en' ? 'en' : 'auto';
