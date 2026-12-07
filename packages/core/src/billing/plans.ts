/**
 * Pro plans and payments, the same for every payment provider (ADR-008).
 * No imports: the billing Edge Functions (Deno) import this file directly.
 */

const MS_PER_DAY = 86_400_000;

/** What can be bought. Each provider maps its own price ids to these (billing_prices). */
export const PRO_PLANS = ['pro_monthly', 'pro_yearly'] as const;
export type ProPlanId = (typeof PRO_PLANS)[number];

export const isProPlanId = (value: unknown): value is ProPlanId =>
  typeof value === 'string' && (PRO_PLANS as readonly string[]).includes(value);

/** Provider ids are short snake_case names, e.g. stripe, google_play, safepay. */
export const PROVIDER_ID_PATTERN = /^[a-z][a-z0-9_]{1,29}$/;

/** What a provider says about one subscription, stored as is (subscriptions.status). */
export const SUBSCRIPTION_STATUSES = [
  'pending',
  'trial',
  'active',
  'grace',
  'on_hold',
  'paused',
  'expired',
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/**
 * What a subscription means at a moment, worked out by the database (subscription_state()):
 * cancelled is still Pro until the period ends; grace is a failed renewal being retried (still
 * Pro); on_hold is grace that ran out with the payment still due (no Pro).
 */
export const PLAN_STATES = [
  'trial',
  'active',
  'cancelled',
  'grace',
  'on_hold',
  'paused',
  'pending',
  'expired',
] as const;
export type PlanState = (typeof PLAN_STATES)[number];

/** States that give Pro. */
export const PRO_STATES: readonly PlanState[] = ['trial', 'active', 'cancelled', 'grace'];

/** What a billing event was, for the money history (billing_events.kind). */
export const BILLING_EVENT_KINDS = [
  'first_payment',
  'renewal',
  'plan_change',
  'refund',
  'payment_failed',
  'status',
] as const;
export type BillingEventKind = (typeof BILLING_EVENT_KINDS)[number];

/** Days Pro stays on after a renewal payment fails, while the provider retries the card. */
export const GRACE_DAYS = 7;

/** When Pro stops for a renewal that has not been paid, counted from when it was due. */
export const graceEndFor = (renewalDueAt: number): number => renewalDueAt + GRACE_DAYS * MS_PER_DAY;

/** Limits shared by the admin forms, the row schemas and the database checks. */
export const PLAN_LIMITS = {
  freeCoachRepliesMax: 100,
  proCoachRepliesMax: 200,
  historyDaysMin: 7,
  historyDaysMax: 3650,
  trialDaysMax: 30,
  giftDaysMax: 366,
  giftReasonMaxLength: 500,
  providerIdMaxLength: 200,
} as const;

/** A provider's current view of one subscription. Newest (by eventAt) wins in the database. */
export interface SubscriptionSnapshot {
  readonly provider: string;
  readonly providerSubscriptionId: string;
  /** Null when the provider charged a price that is not in billing_prices. */
  readonly planId: ProPlanId | null;
  readonly status: SubscriptionStatus;
  readonly willRenew: boolean;
  readonly startedAt: number;
  readonly periodEndsAt: number;
  readonly graceEndsAt: number | null;
  /** A plan change the person scheduled for the next renewal. */
  readonly nextPlanId: ProPlanId | null;
  readonly nextChangeAt: number | null;
  /** Test cards or a sandbox: gives Pro, never counted as revenue. */
  readonly isTest: boolean;
  /** When this state was read from the provider; an older read never overwrites a newer one. */
  readonly eventAt: number;
}

/** One provider event as stored in billing_events: ids and money, never names or emails. */
export interface BillingEventRecord {
  /** "<provider>:<provider event id>", so ids from different providers never clash. */
  readonly id: string;
  readonly provider: string;
  /** The provider's own event type, e.g. invoice.paid. */
  readonly type: string;
  readonly kind: BillingEventKind;
  /** Our user, when the event could be tied to one. */
  readonly userId: string | null;
  readonly providerSubscriptionId: string | null;
  readonly planId: ProPlanId | null;
  /** In currency units, negative for refunds; null when no money moved. */
  readonly amount: number | null;
  readonly currency: string | null;
  readonly countryCode: string | null;
  readonly isTest: boolean;
  readonly occurredAt: number;
}

/** What a webhook turns into: the event to log and, when it says one, a subscription's state. */
export interface BillingUpdate {
  readonly event: BillingEventRecord;
  readonly subscription: SubscriptionSnapshot | null;
}

export const billingEventId = (provider: string, providerEventId: string): string =>
  `${provider}:${providerEventId}`;

const PLAN_RANK: Readonly<Record<ProPlanId, number>> = { pro_monthly: 1, pro_yearly: 2 };

/**
 * Moving to a longer plan is an upgrade (starts now, the provider charges the difference);
 * to a shorter one a downgrade (starts at the next renewal, so nothing paid is lost).
 */
export function planChange(from: ProPlanId, to: ProPlanId): 'upgrade' | 'downgrade' | 'same' {
  if (PLAN_RANK[to] === PLAN_RANK[from]) return 'same';
  return PLAN_RANK[to] > PLAN_RANK[from] ? 'upgrade' : 'downgrade';
}
