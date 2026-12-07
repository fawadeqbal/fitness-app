import {
  OPEN_PLAN,
  type MyPlan,
  type PlanPrice,
  type PlanSettings,
  type PlanSubscription,
  type ProPlanId,
} from '@fitness/core';

import type { ProRepository } from '@/features/pro';

const DAY_MS = 86_400_000;
export const PLAN_NOW = Date.parse('2026-12-07T09:00:00Z');

/** Free with the paywall on, never subscribed: the offer comes with a 7-day trial. */
export const FREE_PLAN: MyPlan = {
  ...OPEN_PLAN,
  isPaywallOn: true,
  coachRepliesPerDay: 5,
  historyDays: 90,
  trialDays: 7,
  isTrialEligible: true,
};

export const subscriptionOf = (overrides: Partial<PlanSubscription> = {}): PlanSubscription => ({
  provider: 'stripe',
  planId: 'pro_monthly',
  state: 'active',
  willRenew: true,
  startedAt: PLAN_NOW - 30 * DAY_MS,
  periodEndsAt: PLAN_NOW + 30 * DAY_MS,
  graceEndsAt: null,
  nextPlanId: null,
  nextChangeAt: null,
  ...overrides,
});

/** Pro through a subscription (the server's answer for a paying person). */
export const proPlanWith = (overrides: Partial<PlanSubscription> = {}): MyPlan => ({
  ...FREE_PLAN,
  isPro: true,
  coachRepliesPerDay: 50,
  historyDays: null,
  isTrialEligible: false,
  subscription: subscriptionOf(overrides),
});

export const PLAN_SETTINGS: PlanSettings = {
  paywallEnabled: true,
  freeCoachRepliesPerDay: 5,
  proCoachRepliesPerDay: 50,
  freeHistoryDays: 90,
  trialDays: 7,
  updatedAt: null,
};

export const priceOf = (planId: ProPlanId, amount: number): PlanPrice => ({
  id: `price-${planId}`,
  planId,
  provider: 'stripe',
  providerPriceId: `price_${planId}`,
  amount,
  currency: 'PKR',
  isActive: true,
});

export const CHECKOUT_URL = 'https://checkout.stripe.com/c/pay/cs_test_1';
export const MANAGE_URL = 'https://billing.stripe.com/p/session/test_1';

/** A Pro repository answering with `plan`, Rs 499 a month and Rs 3,999 a year. */
export function createFakePro({
  plan = FREE_PLAN,
  ...overrides
}: Partial<ProRepository> & { plan?: MyPlan } = {}): ProRepository {
  return {
    myPlan: jest.fn(async () => plan),
    offer: jest.fn(async () => ({
      prices: [priceOf('pro_monthly', 499), priceOf('pro_yearly', 3999)],
      settings: PLAN_SETTINGS,
    })),
    checkoutUrl: jest.fn(async () => CHECKOUT_URL),
    manageUrl: jest.fn(async () => MANAGE_URL),
    cancelForDeletion: jest.fn(async () => 'cancelled' as const),
    ...overrides,
  };
}
