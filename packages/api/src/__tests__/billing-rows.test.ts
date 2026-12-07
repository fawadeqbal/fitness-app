import {
  parseAdminUserPlan,
  parseGiftId,
  parseSubscriberPage,
  parseSubscriptionStats,
  SUBSCRIBER_FILTERS,
} from '../admin-billing';
import {
  billingCancelResponseSchema,
  billingCancelSchema,
  billingErrorSchema,
  billingLinkResponseSchema,
  billingLinkSchema,
  billingRequestSchema,
} from '../billing';
import type { Database } from '../database.types';
import {
  parseBillingPrice,
  parseBillingPrices,
  parseMyPlan,
  parsePlanSettingsRow,
  toBillingPriceInsert,
  toPlanSettingsPatch,
  type BillingPriceInsert,
} from '../pro-plan';

const PERIOD_END = '2027-01-06T09:00:00.123456+00:00';
const STARTED = '2026-12-06T09:00:00+00:00';
const USER = '3f1c2b9e-6a7d-4f3e-9c1a-2b4d6e8f0a1b';

const myPlanResult = {
  is_pro: true,
  paywall_enabled: true,
  coach_replies_per_day: 50,
  history_days: null,
  trial_days: 7,
  is_trial_eligible: false,
  subscription: {
    provider: 'stripe',
    plan_id: 'pro_yearly',
    state: 'cancelled',
    will_renew: false,
    started_at: STARTED,
    period_ends_at: PERIOD_END,
    grace_ends_at: null,
    next_plan_id: null,
    next_change_at: null,
  },
  gift_ends_at: null,
};

describe('my_plan', () => {
  it('maps the server decision to the domain', () => {
    expect(parseMyPlan(myPlanResult)).toEqual({
      isPro: true,
      isPaywallOn: true,
      coachRepliesPerDay: 50,
      historyDays: null,
      trialDays: 7,
      isTrialEligible: false,
      subscription: {
        provider: 'stripe',
        planId: 'pro_yearly',
        state: 'cancelled',
        willRenew: false,
        startedAt: Date.parse(STARTED),
        periodEndsAt: Date.parse('2027-01-06T09:00:00.123Z'),
        graceEndsAt: null,
        nextPlanId: null,
        nextChangeAt: null,
      },
      giftEndsAt: null,
    });
  });

  it('reads a free person with a gift and no subscription', () => {
    const plan = parseMyPlan({
      ...myPlanResult,
      is_pro: true,
      subscription: null,
      gift_ends_at: PERIOD_END,
    });
    expect(plan.subscription).toBeNull();
    expect(plan.giftEndsAt).toBe(Date.parse(PERIOD_END));
  });

  it('rejects states and plans the app does not know', () => {
    const sub = myPlanResult.subscription;
    expect(() =>
      parseMyPlan({ ...myPlanResult, subscription: { ...sub, state: 'lifetime' } }),
    ).toThrow();
    expect(() =>
      parseMyPlan({ ...myPlanResult, subscription: { ...sub, plan_id: 'gold' } }),
    ).toThrow();
    expect(() => parseMyPlan({ ...myPlanResult, history_days: -1 })).toThrow();
    expect(() => parseMyPlan({ ...myPlanResult, gift_ends_at: 'soon' })).toThrow();
  });
});

const settingsRow = {
  paywall_enabled: false,
  free_coach_replies_per_day: 5,
  pro_coach_replies_per_day: 50,
  free_history_days: 90,
  trial_days: 7,
  updated_at: '2026-12-06T14:00:00.5+00:00',
};

describe('plan settings', () => {
  it('maps a row to the domain, and a change to only the columns it touches', () => {
    const settings = parsePlanSettingsRow(settingsRow);
    expect(settings).toEqual({
      paywallEnabled: false,
      freeCoachRepliesPerDay: 5,
      proCoachRepliesPerDay: 50,
      freeHistoryDays: 90,
      trialDays: 7,
      updatedAt: Date.parse('2026-12-06T14:00:00.500Z'),
    });
    const everything: Database['public']['Tables']['plan_settings']['Update'] =
      toPlanSettingsPatch(settings);
    expect(everything).toEqual({
      paywall_enabled: false,
      free_coach_replies_per_day: 5,
      pro_coach_replies_per_day: 50,
      free_history_days: 90,
      trial_days: 7,
    });
    expect(toPlanSettingsPatch({ paywallEnabled: true })).toEqual({ paywall_enabled: true });
    expect(toPlanSettingsPatch({ trialDays: 0, freeHistoryDays: 30 })).toEqual({
      trial_days: 0,
      free_history_days: 30,
    });
    expect(toPlanSettingsPatch({})).toEqual({});
  });

  it('keeps an unreadable time as unknown', () => {
    expect(parsePlanSettingsRow({ ...settingsRow, updated_at: 'never' }).updatedAt).toBeNull();
  });

  it('rejects settings outside the database limits', () => {
    expect(() => parsePlanSettingsRow({ ...settingsRow, trial_days: 31 })).toThrow();
    expect(() => parsePlanSettingsRow({ ...settingsRow, free_history_days: 6 })).toThrow();
    expect(() => parsePlanSettingsRow({ ...settingsRow, pro_coach_replies_per_day: 0 })).toThrow();
  });
});

const priceRow = {
  id: '7a2d4c6e-8f0a-4b1c-9d3e-5f7a9b1c3d5e',
  plan_id: 'pro_monthly',
  provider: 'stripe',
  provider_price_id: 'price_1Q2w3E',
  amount: 499,
  currency: 'PKR',
  is_active: true,
};

describe('prices', () => {
  it('maps rows to the domain', () => {
    expect(parseBillingPrice(priceRow)).toMatchObject({ id: priceRow.id, amount: 499 });
    expect(parseBillingPrices([priceRow])).toEqual([
      {
        id: priceRow.id,
        planId: 'pro_monthly',
        provider: 'stripe',
        providerPriceId: 'price_1Q2w3E',
        amount: 499,
        currency: 'PKR',
        isActive: true,
      },
    ]);
  });

  it('builds an insert for the table, tidying what staff typed', () => {
    const insert: BillingPriceInsert = toBillingPriceInsert({
      planId: 'pro_yearly',
      provider: 'stripe',
      providerPriceId: ' price_9Y8u ',
      amount: 3999,
      currency: 'pkr',
      isActive: true,
    });
    const asTableInsert: Database['public']['Tables']['billing_prices']['Insert'] = insert;
    expect(asTableInsert).toEqual({
      plan_id: 'pro_yearly',
      provider: 'stripe',
      provider_price_id: 'price_9Y8u',
      amount: 3999,
      currency: 'PKR',
      is_active: true,
    });
  });

  it('rejects free prices, unknown plans and bad provider ids', () => {
    expect(() => parseBillingPrices([{ ...priceRow, amount: 0 }])).toThrow();
    expect(() => parseBillingPrices([{ ...priceRow, plan_id: 'lifetime' }])).toThrow();
    expect(() => parseBillingPrices([{ ...priceRow, provider: 'Stripe' }])).toThrow();
  });
});

describe('billing function contract', () => {
  it('accepts the three actions', () => {
    expect(
      billingRequestSchema.parse({
        action: 'checkout',
        planId: 'pro_monthly',
        provider: 'stripe',
        locale: 'ur',
      }),
    ).toEqual({ action: 'checkout', planId: 'pro_monthly', provider: 'stripe', locale: 'ur' });
    expect(billingRequestSchema.parse({ action: 'manage', locale: 'en' }).action).toBe('manage');
    expect(billingRequestSchema.parse({ action: 'cancel_for_deletion' }).action).toBe(
      'cancel_for_deletion',
    );
  });

  it('rejects unknown actions, plans and providers', () => {
    const checkout = {
      action: 'checkout',
      planId: 'pro_monthly',
      provider: 'stripe',
      locale: 'en',
    };
    expect(billingRequestSchema.safeParse({ action: 'refund' }).success).toBe(false);
    expect(billingRequestSchema.safeParse({ ...checkout, planId: 'gold' }).success).toBe(false);
    expect(billingRequestSchema.safeParse({ ...checkout, provider: '../x' }).success).toBe(false);
  });

  it('only hands back secure links', () => {
    expect(
      billingLinkSchema.safeParse({ url: 'https://checkout.stripe.com/c/pay/cs_1' }).success,
    ).toBe(true);
    expect(billingLinkSchema.safeParse({ url: 'http://checkout.example/pay' }).success).toBe(false);
    expect(billingLinkSchema.safeParse({ url: 'javascript:alert(1)' }).success).toBe(false);
    expect(billingCancelSchema.parse({ cancelled: 1 })).toEqual({ cancelled: 1 });
  });

  it('reads answers and the typed errors', () => {
    const url = 'https://billing.stripe.com/p/session/1';
    expect(billingLinkResponseSchema.parse({ data: { url } }).data.url).toBe(url);
    expect(billingCancelResponseSchema.parse({ data: { cancelled: 0 } }).data.cancelled).toBe(0);
    expect(billingLinkResponseSchema.safeParse({ url }).success).toBe(false);
    expect(
      billingErrorSchema.parse({
        error: { code: 'manage_in_store', message: 'Cancel in the store' },
      }).error.code,
    ).toBe('manage_in_store');
    expect(billingErrorSchema.safeParse({ error: { code: 'teapot', message: '' } }).success).toBe(
      false,
    );
  });
});

describe('admin billing', () => {
  it('maps the subscription stats', () => {
    expect(
      parseSubscriptionStats({
        paying: 12,
        paying_monthly: 9,
        paying_yearly: 3,
        trials: 4,
        grace: 1,
        on_hold: 2,
        gifts: 5,
        gifts_ending_7d: 1,
        revenue_30d: [
          { currency: 'PKR', amount: 5489 },
          { currency: 'USD', amount: 19.98 },
        ],
      }),
    ).toEqual({
      paying: 12,
      payingMonthly: 9,
      payingYearly: 3,
      trials: 4,
      grace: 1,
      onHold: 2,
      gifts: 5,
      giftsEnding7d: 1,
      revenue30d: [
        { currency: 'PKR', amount: 5489 },
        { currency: 'USD', amount: 19.98 },
      ],
    });
  });

  it('maps a page of subscribers, someone with only a gift too', () => {
    const page = parseSubscriberPage([
      {
        user_id: USER,
        email: 'a@example.test',
        display_name: null,
        provider: null,
        plan_id: null,
        state: null,
        period_ends_at: null,
        grace_ends_at: null,
        gift_ends_at: PERIOD_END,
        is_pro: true,
        is_test: false,
        total_count: '31',
      },
    ]);
    expect(page.total).toBe(31);
    expect(page.subscribers[0]).toEqual({
      userId: USER,
      email: 'a@example.test',
      displayName: null,
      provider: null,
      planId: null,
      state: null,
      periodEndsAt: null,
      graceEndsAt: null,
      giftEndsAt: Date.parse(PERIOD_END),
      isPro: true,
      isTest: false,
    });
    expect(parseSubscriberPage([])).toEqual({ subscribers: [], total: 0 });
    expect(SUBSCRIBER_FILTERS).toContain('problems');
  });

  it('maps one person’s plan, gifts and billing history', () => {
    const plan = parseAdminUserPlan({
      is_pro: true,
      subscriptions: [
        {
          id: '9b8c7d6e-5f4a-4b3c-8d2e-1f0a9b8c7d6e',
          provider: 'stripe',
          provider_subscription_id: 'sub_1',
          plan_id: 'pro_monthly',
          state: 'grace',
          will_renew: true,
          started_at: STARTED,
          period_ends_at: PERIOD_END,
          grace_ends_at: PERIOD_END,
          next_plan_id: null,
          next_change_at: null,
          is_test: true,
        },
      ],
      gifts: [
        {
          id: '1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
          starts_at: STARTED,
          ends_at: PERIOD_END,
          reason: 'Beta tester',
          granted_by_email: null,
          ended_early_at: STARTED,
        },
      ],
      events: [
        {
          id: 'stripe:evt_1',
          provider: 'stripe',
          type: 'refund.created',
          kind: 'refund',
          plan_id: null,
          amount: -499,
          currency: 'PKR',
          is_test: false,
          occurred_at: STARTED,
        },
      ],
    });
    expect(plan.subscriptions[0]).toMatchObject({
      providerSubscriptionId: 'sub_1',
      state: 'grace',
      graceEndsAt: Date.parse(PERIOD_END),
      isTest: true,
    });
    expect(plan.gifts[0]).toMatchObject({
      reason: 'Beta tester',
      endedEarlyAt: Date.parse(STARTED),
    });
    expect(plan.events[0]).toMatchObject({
      kind: 'refund',
      amount: -499,
      occurredAt: Date.parse(STARTED),
    });
  });

  it('reads the id of a new gift', () => {
    expect(parseGiftId(USER)).toBe(USER);
    expect(() => parseGiftId('gift-1')).toThrow();
  });

  it('rejects event kinds the admin cannot show', () => {
    expect(() =>
      parseAdminUserPlan({
        is_pro: false,
        subscriptions: [],
        gifts: [],
        events: [
          {
            id: 'x:1',
            provider: 'x',
            type: 't',
            kind: 'bonus',
            plan_id: null,
            amount: null,
            currency: null,
            is_test: false,
            occurred_at: STARTED,
          },
        ],
      }),
    ).toThrow();
  });
});
