import {
  coachRepliesLeft,
  hasProState,
  isHistoryLocked,
  OPEN_PLAN,
  planView,
  primaryPlanAction,
  priceFor,
  yearlySavingsPercent,
  type MyPlan,
  type PlanPrice,
  type PlanSubscription,
} from '../billing/plan-view';
import {
  billingEventId,
  graceEndFor,
  GRACE_DAYS,
  isProPlanId,
  planChange,
  PROVIDER_ID_PATTERN,
} from '../billing/plans';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-07T09:00:00Z');

const subscription = (overrides: Partial<PlanSubscription> = {}): PlanSubscription => ({
  provider: 'stripe',
  planId: 'pro_monthly',
  state: 'active',
  willRenew: true,
  startedAt: NOW - 30 * DAY,
  periodEndsAt: NOW + DAY,
  graceEndsAt: null,
  nextPlanId: null,
  nextChangeAt: null,
  ...overrides,
});

const plan = (overrides: Partial<MyPlan> = {}): MyPlan => ({
  ...OPEN_PLAN,
  isPaywallOn: true,
  coachRepliesPerDay: 5,
  historyDays: 90,
  trialDays: 7,
  isTrialEligible: true,
  ...overrides,
});

describe('plans', () => {
  it('knows the plans and provider ids', () => {
    expect(isProPlanId('pro_yearly')).toBe(true);
    expect(isProPlanId('pro_lifetime')).toBe(false);
    expect(isProPlanId(7)).toBe(false);
    expect(PROVIDER_ID_PATTERN.test('google_play')).toBe(true);
    expect(PROVIDER_ID_PATTERN.test('Stripe')).toBe(false);
  });

  it('prefixes event ids with the provider so providers never clash', () => {
    expect(billingEventId('stripe', 'evt_1')).toBe('stripe:evt_1');
  });

  it('keeps Pro for the grace days after a renewal was due', () => {
    expect(graceEndFor(NOW)).toBe(NOW + GRACE_DAYS * DAY);
  });

  it('calls a longer plan an upgrade and a shorter one a downgrade', () => {
    expect(planChange('pro_monthly', 'pro_yearly')).toBe('upgrade');
    expect(planChange('pro_yearly', 'pro_monthly')).toBe('downgrade');
    expect(planChange('pro_yearly', 'pro_yearly')).toBe('same');
  });
});

describe('planView', () => {
  it('shows Free without a plan or a gift', () => {
    expect(planView(plan())).toEqual({ kind: 'free' });
  });

  it('leads with a subscription that still matters, even over a gift', () => {
    const onHold = subscription({ state: 'on_hold' });
    expect(planView(plan({ subscription: onHold, giftEndsAt: NOW + DAY }))).toEqual({
      kind: 'on_hold',
      subscription: onHold,
    });
  });

  it('shows a running gift over an expired plan', () => {
    const expired = subscription({ state: 'expired' });
    expect(planView(plan({ subscription: expired, giftEndsAt: NOW + DAY }))).toEqual({
      kind: 'gift',
      endsAt: NOW + DAY,
    });
    expect(planView(plan({ subscription: expired }))).toEqual({
      kind: 'expired',
      subscription: expired,
    });
  });
});

describe('primaryPlanAction', () => {
  it('offers Pro only with the paywall on and no Pro', () => {
    expect(primaryPlanAction(plan())).toBe('subscribe');
    expect(primaryPlanAction(plan({ isPaywallOn: false }))).toBe('none');
    expect(primaryPlanAction(plan({ isPro: true, giftEndsAt: NOW + DAY }))).toBe('none');
  });

  it('sends anyone with a live plan to manage it, payment problems included', () => {
    for (const state of ['trial', 'active', 'cancelled', 'grace', 'on_hold', 'paused'] as const) {
      expect(primaryPlanAction(plan({ subscription: subscription({ state }) }))).toBe('manage');
    }
  });

  it('lets someone whose plan ended, or never got paid, subscribe again', () => {
    for (const state of ['expired', 'pending'] as const) {
      expect(primaryPlanAction(plan({ subscription: subscription({ state }) }))).toBe('subscribe');
    }
  });
});

describe('entitlement helpers', () => {
  it('knows which states give Pro', () => {
    expect(hasProState('cancelled')).toBe(true);
    expect(hasProState('grace')).toBe(true);
    expect(hasProState('on_hold')).toBe(false);
  });

  it('locks chart ranges past the plan history', () => {
    expect(isHistoryLocked(365, plan())).toBe(true);
    expect(isHistoryLocked(90, plan())).toBe(false);
    expect(isHistoryLocked(365, plan({ historyDays: null }))).toBe(false);
  });

  it('counts coach replies left, never below zero', () => {
    expect(coachRepliesLeft(plan(), 3)).toBe(2);
    expect(coachRepliesLeft(plan(), 9)).toBe(0);
  });
});

describe('prices', () => {
  const price = (overrides: Partial<PlanPrice>): PlanPrice => ({
    id: '1',
    planId: 'pro_monthly',
    provider: 'stripe',
    providerPriceId: 'price_1',
    amount: 499,
    currency: 'PKR',
    isActive: true,
    ...overrides,
  });

  it('works out the yearly saving', () => {
    expect(yearlySavingsPercent(499, 3999)).toBe(33);
    expect(yearlySavingsPercent(499, 6000)).toBe(0);
    expect(yearlySavingsPercent(0, 100)).toBe(0);
  });

  it('finds the price on sale for a plan and provider', () => {
    const prices = [
      price({ id: 'old', isActive: false }),
      price({ id: 'year', planId: 'pro_yearly', amount: 3999 }),
      price({ id: 'now' }),
    ];
    expect(priceFor(prices, 'pro_monthly', 'stripe')?.id).toBe('now');
    expect(priceFor(prices, 'pro_monthly', 'google_play')).toBeNull();
  });
});
