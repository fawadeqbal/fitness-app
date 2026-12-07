import type { AdminUserPlan, PlanSettingsPatch, Subscriber, SubscriptionStats } from '@fitness/api';
import type { PlanPrice, PlanSettings } from '@fitness/core';

import type { SubscriberQuery } from '@/features/billing';

const NOW = Date.parse('2026-12-03T12:00:00Z');
const DAY = 86_400_000;
export const AYESHA_ID = '00000000-0000-4000-8000-00000000000a';
export const NEW_GIFT_ID = '50000000-0000-4000-8000-0000000000ff';
const NEW_PRICE_ID = '40000000-0000-4000-8000-0000000000ff';

export const makeSubscriptionStats = (
  overrides: Partial<SubscriptionStats> = {},
): SubscriptionStats => ({
  paying: 12,
  payingMonthly: 8,
  payingYearly: 4,
  trials: 3,
  grace: 1,
  onHold: 1,
  gifts: 2,
  giftsEnding7d: 1,
  revenue30d: [
    { currency: 'PKR', amount: 5988 },
    { currency: 'USD', amount: 49 },
  ],
  ...overrides,
});

export const makeSubscriber = (overrides: Partial<Subscriber> = {}): Subscriber => ({
  userId: AYESHA_ID,
  email: 'ayesha@example.test',
  displayName: 'Ayesha',
  provider: 'stripe',
  planId: 'pro_monthly',
  state: 'active',
  periodEndsAt: Date.parse('2027-01-01T10:00:00Z'),
  graceEndsAt: null,
  giftEndsAt: null,
  isPro: true,
  isTest: false,
  ...overrides,
});

export const makePersonPlan = (overrides: Partial<AdminUserPlan> = {}): AdminUserPlan => ({
  isPro: true,
  subscriptions: [
    {
      id: '60000000-0000-4000-8000-000000000001',
      provider: 'stripe',
      providerSubscriptionId: 'sub_1Q2w3E',
      planId: 'pro_monthly',
      state: 'active',
      willRenew: true,
      startedAt: Date.parse('2026-12-01T10:00:00Z'),
      periodEndsAt: Date.parse('2027-01-01T10:00:00Z'),
      graceEndsAt: null,
      nextPlanId: 'pro_yearly',
      nextChangeAt: Date.parse('2027-01-01T10:00:00Z'),
      isTest: false,
    },
  ],
  gifts: [
    {
      id: '50000000-0000-4000-8000-000000000001',
      startsAt: NOW - DAY,
      endsAt: NOW + 6 * DAY,
      reason: 'Beta tester',
      grantedByEmail: 'admin@example.test',
      endedEarlyAt: null,
    },
  ],
  events: [
    {
      id: 'stripe:evt_2',
      provider: 'stripe',
      type: 'refund.created',
      kind: 'refund',
      planId: 'pro_monthly',
      amount: -499,
      currency: 'PKR',
      isTest: false,
      occurredAt: Date.parse('2026-12-02T10:00:00Z'),
    },
    {
      id: 'stripe:evt_1',
      provider: 'stripe',
      type: 'invoice.paid',
      kind: 'first_payment',
      planId: 'pro_monthly',
      amount: 499,
      currency: 'PKR',
      isTest: true,
      occurredAt: Date.parse('2026-12-01T10:00:00Z'),
    },
  ],
  ...overrides,
});

export const makePlanSettings = (overrides: Partial<PlanSettings> = {}): PlanSettings => ({
  paywallEnabled: false,
  freeCoachRepliesPerDay: 5,
  proCoachRepliesPerDay: 50,
  freeHistoryDays: 90,
  trialDays: 7,
  updatedAt: Date.parse('2026-12-01T09:00:00Z'),
  ...overrides,
});

export const makePrice = (overrides: Partial<PlanPrice> = {}): PlanPrice => ({
  id: '40000000-0000-4000-8000-000000000001',
  planId: 'pro_monthly',
  provider: 'stripe',
  providerPriceId: 'price_m1',
  amount: 499,
  currency: 'PKR',
  isActive: true,
  ...overrides,
});

/** Like the database trigger: one price on sale per plan and provider. */
const putOnSale = (prices: readonly PlanPrice[], target: PlanPrice): PlanPrice[] =>
  prices.map((p) =>
    p.id === target.id
      ? { ...p, isActive: true }
      : p.planId === target.planId && p.provider === target.provider
        ? { ...p, isActive: false }
        : p,
  );

export interface FakeBillingOptions {
  subscriptionStats?: SubscriptionStats;
  subscribers?: Subscriber[];
  personPlan?: AdminUserPlan;
  planSettings?: PlanSettings;
  prices?: PlanPrice[];
}

/** In-memory subscriptions and plans repositories with jest spies. */
export function createFakeBilling(options: FakeBillingOptions = {}) {
  const subscribers = options.subscribers ?? [makeSubscriber()];
  let plan = options.personPlan ?? makePersonPlan();
  let settings = options.planSettings ?? makePlanSettings();
  let prices = options.prices ?? [makePrice()];
  return {
    subscriptions: {
      stats: jest.fn(async () => options.subscriptionStats ?? makeSubscriptionStats()),
      list: jest.fn(async ({ search }: SubscriberQuery) => {
        const matching = subscribers.filter(
          (s) => s.email.includes(search) || (s.displayName ?? '').includes(search),
        );
        return { subscribers: matching, total: matching.length };
      }),
      personPlan: jest.fn(async () => plan),
      giftPro: jest.fn(async (_userId: string, days: number, reason: string) => {
        const gift = {
          id: NEW_GIFT_ID,
          startsAt: NOW,
          endsAt: NOW + days * DAY,
          reason,
          grantedByEmail: 'admin@example.test',
          endedEarlyAt: null,
        };
        plan = { ...plan, isPro: true, gifts: [gift, ...plan.gifts] };
        return NEW_GIFT_ID;
      }),
      setGiftEnded: jest.fn(async (giftId: string, isEnded: boolean) => {
        plan = {
          ...plan,
          gifts: plan.gifts.map((g) =>
            g.id === giftId ? { ...g, endedEarlyAt: isEnded ? NOW : null } : g,
          ),
        };
      }),
    },
    plans: {
      settings: jest.fn(async () => settings),
      saveSettings: jest.fn(async (patch: PlanSettingsPatch) => {
        settings = { ...settings, ...patch, updatedAt: NOW };
        return settings;
      }),
      prices: jest.fn(async () => prices),
      addPrice: jest.fn(async (price: Omit<PlanPrice, 'id'>) => {
        const added = { ...price, id: NEW_PRICE_ID };
        prices = added.isActive ? putOnSale([...prices, added], added) : [...prices, added];
        return added;
      }),
      setPriceOnSale: jest.fn(async (priceId: string, isOnSale: boolean) => {
        const target = prices.find((p) => p.id === priceId);
        if (!target) throw new Error('no such price');
        prices = isOnSale
          ? putOnSale(prices, target)
          : prices.map((p) => (p.id === priceId ? { ...p, isActive: false } : p));
      }),
    },
  };
}
