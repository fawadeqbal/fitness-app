import {
  BILLING_EVENT_KINDS,
  PLAN_STATES,
  PRO_PLANS,
  type BillingEventKind,
  type PlanState,
  type PlanSubscription,
  type ProPlanId,
} from '@fitness/core';
import { z } from 'zod';

import { count, timestamp } from './zod-fields';

const planId = z.enum(PRO_PLANS);
const planState = z.enum(PLAN_STATES);
const money = z.object({ currency: z.string(), amount: z.number() });

/** Result of `admin_subscription_stats(as_of)`. Test payments are never counted. */
export const subscriptionStatsSchema = z.object({
  paying: count,
  paying_monthly: count,
  paying_yearly: count,
  trials: count,
  grace: count,
  on_hold: count,
  gifts: count,
  gifts_ending_7d: count,
  revenue_30d: z.array(money),
});

export interface RevenueTotal {
  readonly currency: string;
  /** In currency units, refunds taken off. */
  readonly amount: number;
}

export interface SubscriptionStats {
  /** Active or cancelled-but-paid-up plans. */
  readonly paying: number;
  readonly payingMonthly: number;
  readonly payingYearly: number;
  readonly trials: number;
  /** Renewal failed, Pro still on while the card is retried. */
  readonly grace: number;
  /** Grace over, payment still due, no Pro. */
  readonly onHold: number;
  /** People with a running gift. */
  readonly gifts: number;
  readonly giftsEnding7d: number;
  /** Money in over the last 30 days, one total per currency. */
  readonly revenue30d: readonly RevenueTotal[];
}

export const parseSubscriptionStats = (input: unknown): SubscriptionStats => {
  const s = subscriptionStatsSchema.parse(input);
  return {
    paying: s.paying,
    payingMonthly: s.paying_monthly,
    payingYearly: s.paying_yearly,
    trials: s.trials,
    grace: s.grace,
    onHold: s.on_hold,
    gifts: s.gifts,
    giftsEnding7d: s.gifts_ending_7d,
    revenue30d: s.revenue_30d,
  };
};

/** `admin_gift_pro` returns the new gift's id. */
export const parseGiftId = (input: unknown): string => z.uuid().parse(input);

/** The lists on the Subscriptions page (`admin_list_subscribers(status_filter, ...)`). */
export const SUBSCRIBER_FILTERS = [
  'all',
  'trial',
  'active',
  'cancelled',
  'problems',
  'expired',
  'gifts',
] as const;
export type SubscriberFilter = (typeof SUBSCRIBER_FILTERS)[number];

/** One row of `admin_list_subscribers`. */
export const subscriberRowSchema = z.object({
  user_id: z.uuid(),
  email: z.string(),
  display_name: z.string().nullable(),
  provider: z.string().nullable(),
  plan_id: planId.nullable(),
  state: planState.nullable(),
  period_ends_at: timestamp.nullable(),
  grace_ends_at: timestamp.nullable(),
  gift_ends_at: timestamp.nullable(),
  is_pro: z.boolean(),
  is_test: z.boolean(),
  total_count: count,
});

export interface Subscriber {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string | null;
  /** The subscription that matters most; all null for someone who only has gifts. */
  readonly provider: string | null;
  readonly planId: ProPlanId | null;
  readonly state: PlanState | null;
  readonly periodEndsAt: number | null;
  readonly graceEndsAt: number | null;
  /** End of the running gift (and any queued after it). */
  readonly giftEndsAt: number | null;
  readonly isPro: boolean;
  readonly isTest: boolean;
}

export interface SubscriberPage {
  readonly subscribers: readonly Subscriber[];
  readonly total: number;
}

export const parseSubscriberPage = (input: unknown): SubscriberPage => {
  const rows = z.array(subscriberRowSchema).parse(input);
  return {
    total: rows[0]?.total_count ?? 0,
    subscribers: rows.map((r) => ({
      userId: r.user_id,
      email: r.email,
      displayName: r.display_name,
      provider: r.provider,
      planId: r.plan_id,
      state: r.state,
      periodEndsAt: r.period_ends_at,
      graceEndsAt: r.grace_ends_at,
      giftEndsAt: r.gift_ends_at,
      isPro: r.is_pro,
      isTest: r.is_test,
    })),
  };
};

/** Result of `admin_user_plan(target_user_id)`. */
export const adminUserPlanSchema = z.object({
  is_pro: z.boolean(),
  subscriptions: z.array(
    z.object({
      id: z.uuid(),
      provider: z.string(),
      provider_subscription_id: z.string(),
      plan_id: planId.nullable(),
      state: planState,
      will_renew: z.boolean(),
      started_at: timestamp,
      period_ends_at: timestamp,
      grace_ends_at: timestamp.nullable(),
      next_plan_id: planId.nullable(),
      next_change_at: timestamp.nullable(),
      is_test: z.boolean(),
    }),
  ),
  gifts: z.array(
    z.object({
      id: z.uuid(),
      starts_at: timestamp,
      ends_at: timestamp,
      reason: z.string(),
      granted_by_email: z.string().nullable(),
      ended_early_at: timestamp.nullable(),
    }),
  ),
  events: z.array(
    z.object({
      id: z.string(),
      provider: z.string(),
      type: z.string(),
      kind: z.enum(BILLING_EVENT_KINDS),
      plan_id: planId.nullable(),
      amount: z.number().nullable(),
      currency: z.string().nullable(),
      is_test: z.boolean(),
      occurred_at: timestamp,
    }),
  ),
});

export interface AdminSubscription extends PlanSubscription {
  readonly id: string;
  /** The provider's own id (e.g. Stripe's sub_...), to look it up in their dashboard. */
  readonly providerSubscriptionId: string;
  readonly isTest: boolean;
}

/** Pro given by staff. */
export interface ProGift {
  readonly id: string;
  readonly startsAt: number;
  readonly endsAt: number;
  readonly reason: string;
  /** Null when that staff account was deleted. */
  readonly grantedByEmail: string | null;
  readonly endedEarlyAt: number | null;
}

/** One provider event in a person's billing history. */
export interface BillingHistoryEntry {
  readonly id: string;
  readonly provider: string;
  /** The provider's own event type, e.g. invoice.paid. */
  readonly type: string;
  readonly kind: BillingEventKind;
  readonly planId: ProPlanId | null;
  /** In currency units, negative for refunds; null when no money moved. */
  readonly amount: number | null;
  readonly currency: string | null;
  readonly isTest: boolean;
  readonly occurredAt: number;
}

export interface AdminUserPlan {
  readonly isPro: boolean;
  /** Latest period first. */
  readonly subscriptions: readonly AdminSubscription[];
  /** Latest end first. */
  readonly gifts: readonly ProGift[];
  /** The last 100 events, newest first. */
  readonly events: readonly BillingHistoryEntry[];
}

export const parseAdminUserPlan = (input: unknown): AdminUserPlan => {
  const p = adminUserPlanSchema.parse(input);
  return {
    isPro: p.is_pro,
    subscriptions: p.subscriptions.map((s) => ({
      id: s.id,
      provider: s.provider,
      providerSubscriptionId: s.provider_subscription_id,
      planId: s.plan_id,
      state: s.state,
      willRenew: s.will_renew,
      startedAt: s.started_at,
      periodEndsAt: s.period_ends_at,
      graceEndsAt: s.grace_ends_at,
      nextPlanId: s.next_plan_id,
      nextChangeAt: s.next_change_at,
      isTest: s.is_test,
    })),
    gifts: p.gifts.map((g) => ({
      id: g.id,
      startsAt: g.starts_at,
      endsAt: g.ends_at,
      reason: g.reason,
      grantedByEmail: g.granted_by_email,
      endedEarlyAt: g.ended_early_at,
    })),
    events: p.events.map((e) => ({
      id: e.id,
      provider: e.provider,
      type: e.type,
      kind: e.kind,
      planId: e.plan_id,
      amount: e.amount,
      currency: e.currency,
      isTest: e.is_test,
      occurredAt: e.occurred_at,
    })),
  };
};
