import { assertEquals } from '@std/assert';

import { toEventJson, toSubscriptionJson } from './store.ts';

const AT = Date.parse('2026-12-06T10:00:00Z');

Deno.test('events and states reach record_billing_event in its own shape', () => {
  assertEquals(
    toEventJson({
      id: 'stripe:evt_1',
      provider: 'stripe',
      type: 'invoice.paid',
      kind: 'renewal',
      userId: '00000000-0000-4000-8000-00000000000a',
      providerSubscriptionId: 'sub_1',
      planId: 'pro_monthly',
      amount: 499,
      currency: 'PKR',
      countryCode: 'PK',
      isTest: false,
      occurredAt: AT,
    }),
    {
      id: 'stripe:evt_1',
      provider: 'stripe',
      type: 'invoice.paid',
      kind: 'renewal',
      user_id: '00000000-0000-4000-8000-00000000000a',
      provider_subscription_id: 'sub_1',
      plan_id: 'pro_monthly',
      amount: 499,
      currency: 'PKR',
      country_code: 'PK',
      is_test: false,
      occurred_at: '2026-12-06T10:00:00.000Z',
    },
  );
  assertEquals(
    toSubscriptionJson({
      provider: 'stripe',
      providerSubscriptionId: 'sub_1',
      planId: 'pro_yearly',
      status: 'grace',
      willRenew: true,
      startedAt: AT,
      periodEndsAt: AT + 1000,
      graceEndsAt: AT + 2000,
      nextPlanId: null,
      nextChangeAt: null,
      isTest: true,
      eventAt: AT + 3000,
    }),
    {
      provider: 'stripe',
      provider_subscription_id: 'sub_1',
      plan_id: 'pro_yearly',
      status: 'grace',
      will_renew: true,
      started_at: '2026-12-06T10:00:00.000Z',
      period_ends_at: '2026-12-06T10:00:01.000Z',
      grace_ends_at: '2026-12-06T10:00:02.000Z',
      next_plan_id: null,
      next_change_at: null,
      is_test: true,
      event_at: '2026-12-06T10:00:03.000Z',
    },
  );
});
