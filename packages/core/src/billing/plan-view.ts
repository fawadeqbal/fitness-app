import { PRO_STATES, type PlanState, type ProPlanId } from './plans';

const MS_PER_DAY = 86_400_000;

/** What Free and Pro get, and the paywall switch (plan_settings). Staff edit it. */
export interface PlanSettings {
  readonly paywallEnabled: boolean;
  readonly freeCoachRepliesPerDay: number;
  readonly proCoachRepliesPerDay: number;
  /** How far back Free can look in progress charts. */
  readonly freeHistoryDays: number;
  /** Free trial for people who never subscribed (0 = none). */
  readonly trialDays: number;
  /** Epoch ms of the last change; null before the first save is read back. */
  readonly updatedAt: number | null;
}

/** A price on sale for one plan with one provider (billing_prices). */
export interface PlanPrice {
  readonly id: string;
  readonly planId: ProPlanId;
  readonly provider: string;
  /** The provider's own price id, e.g. Stripe's price_... */
  readonly providerPriceId: string;
  /** In currency units: Rs 499 is 499. */
  readonly amount: number;
  readonly currency: string;
  readonly isActive: boolean;
}

/** The subscription that matters most for a person right now. */
export interface PlanSubscription {
  readonly provider: string;
  readonly planId: ProPlanId | null;
  readonly state: PlanState;
  readonly willRenew: boolean;
  readonly startedAt: number;
  readonly periodEndsAt: number;
  readonly graceEndsAt: number | null;
  readonly nextPlanId: ProPlanId | null;
  readonly nextChangeAt: number | null;
}

/** The signed-in person's plan, as the server decided it (my_plan()). */
export interface MyPlan {
  readonly isPro: boolean;
  readonly isPaywallOn: boolean;
  readonly coachRepliesPerDay: number;
  /** How far back progress charts reach; null = all of it. */
  readonly historyDays: number | null;
  readonly trialDays: number;
  readonly isTrialEligible: boolean;
  readonly subscription: PlanSubscription | null;
  /** End of the running gift (with any gifts queued after it); null without one. */
  readonly giftEndsAt: number | null;
}

/** Daily coach replies before the server has answered, and in prototype mode. */
export const DEFAULT_COACH_REPLIES_PER_DAY = 50;

/** Prototype mode (no server): today's app, nothing locked, nothing for sale. */
export const OPEN_PLAN: MyPlan = {
  isPro: false,
  isPaywallOn: false,
  coachRepliesPerDay: DEFAULT_COACH_REPLIES_PER_DAY,
  historyDays: null,
  trialDays: 0,
  isTrialEligible: false,
  subscription: null,
  giftEndsAt: null,
};

/** What the "Your plan" screen leads with. A subscription that still matters beats a gift. */
export type PlanView =
  | { readonly kind: 'free' }
  | { readonly kind: 'gift'; readonly endsAt: number }
  | { readonly kind: PlanState; readonly subscription: PlanSubscription };

export function planView(plan: MyPlan): PlanView {
  const subscription = plan.subscription;
  if (subscription && subscription.state !== 'expired') {
    return { kind: subscription.state, subscription };
  }
  if (plan.giftEndsAt !== null) return { kind: 'gift', endsAt: plan.giftEndsAt };
  return subscription ? { kind: 'expired', subscription } : { kind: 'free' };
}

/**
 * The one main action on the plan screens: subscribe (nothing that renews), manage (a plan to
 * change, cancel or fix the card for), or nothing (paywall off and no plan to manage).
 */
export function primaryPlanAction(plan: MyPlan): 'subscribe' | 'manage' | 'none' {
  const state = plan.subscription?.state;
  const hasLivePlan = state !== undefined && state !== 'expired' && state !== 'pending';
  if (hasLivePlan) return 'manage';
  return plan.isPaywallOn && !plan.isPro ? 'subscribe' : 'none';
}

export const hasProState = (state: PlanState): boolean => PRO_STATES.includes(state);

/**
 * Whether the app shows plans at all. With the paywall off and no plan or gift to look at,
 * Pro stays out of sight and the app is today's app.
 */
export const isPlanShown = (plan: MyPlan): boolean =>
  plan.isPaywallOn || planView(plan).kind !== 'free';

/** Whether a plan would charge again; deleting the account stops it first. */
export const isPlanRenewing = (plan: MyPlan): boolean =>
  plan.subscription !== null &&
  plan.subscription.willRenew &&
  plan.subscription.state !== 'expired';

/** Whether checkout starts with a free trial: one is on offer and the person never subscribed. */
export const hasTrialOffer = (plan: MyPlan): boolean => plan.isTrialEligible && plan.trialDays > 0;

/** When a trial that starts now would end, which is when the first payment is taken. */
export const trialEndFor = (startMs: number, trialDays: number): number =>
  startMs + trialDays * MS_PER_DAY;

/** Whether a chart range reaches further back than the plan allows. */
export const isHistoryLocked = (rangeDays: number, plan: MyPlan): boolean =>
  plan.historyDays !== null && rangeDays > plan.historyDays;

export const coachRepliesLeft = (plan: MyPlan, usedToday: number): number =>
  Math.max(0, plan.coachRepliesPerDay - usedToday);

const MONTHS_PER_YEAR = 12;
const PERCENT = 100;

/** How much the yearly plan saves against twelve months, rounded down to a whole percent. */
export function yearlySavingsPercent(monthlyAmount: number, yearlyAmount: number): number {
  const twelveMonths = monthlyAmount * MONTHS_PER_YEAR;
  if (twelveMonths <= 0 || yearlyAmount >= twelveMonths) return 0;
  return Math.floor((1 - yearlyAmount / twelveMonths) * PERCENT);
}

/** What the yearly plan comes to each month, to compare with the monthly plan. */
export const perMonth = (yearlyAmount: number): number => yearlyAmount / MONTHS_PER_YEAR;

/** The price on sale for a plan with a provider, if staff have set one. */
export const priceFor = (
  prices: readonly PlanPrice[],
  planId: ProPlanId,
  provider: string,
): PlanPrice | null =>
  prices.find((p) => p.isActive && p.planId === planId && p.provider === provider) ?? null;
