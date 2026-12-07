import { assertEquals } from '@std/assert';
import { GRACE_DAYS } from '@fitness/core';

import { DAY_MS, invoice, NOW, NOW_SEC, subscription } from './fixtures.ts';
import {
  currentPeriod,
  firstUserId,
  fromMinorUnits,
  invoiceCountry,
  invoiceSubscriptionId,
  nextPhase,
  paidInvoiceKind,
  stripeLocale,
  toSnapshot,
} from './mapping.ts';
import { stripeInvoiceSchema, stripeSubscriptionSchema } from './objects.ts';

const sub = (overrides: Record<string, unknown> = {}) =>
  stripeSubscriptionSchema.parse(subscription(overrides));
const PLANS = { planId: 'pro_monthly', nextPlanId: null, nextChangeAt: null } as const;

Deno.test('an active plan renews and is Pro until the period ends', () => {
  const snapshot = toSnapshot(sub(), PLANS, NOW);
  assertEquals(snapshot, {
    provider: 'stripe',
    providerSubscriptionId: 'sub_1QxA',
    planId: 'pro_monthly',
    status: 'active',
    willRenew: true,
    startedAt: NOW - 10 * DAY_MS,
    periodEndsAt: NOW + 20 * DAY_MS,
    graceEndsAt: null,
    nextPlanId: null,
    nextChangeAt: null,
    isTest: true,
    eventAt: NOW,
  });
});

Deno.test('Stripe statuses map to ours', () => {
  const statusOf = (status: string) => toSnapshot(sub({ status }), PLANS, NOW).status;
  assertEquals(
    [
      'trialing',
      'active',
      'past_due',
      'unpaid',
      'paused',
      'incomplete',
      'incomplete_expired',
      'canceled',
    ].map(statusOf),
    ['trial', 'active', 'grace', 'on_hold', 'paused', 'pending', 'expired', 'expired'],
  );
});

Deno.test('cancelling at the period end (or before it) stops renewal', () => {
  assertEquals(toSnapshot(sub({ cancel_at_period_end: true }), PLANS, NOW).willRenew, false);
  assertEquals(toSnapshot(sub({ cancel_at: NOW_SEC + 20 * 86_400 }), PLANS, NOW).willRenew, false);
  // A cancel date after the next renewal: that renewal still happens.
  assertEquals(toSnapshot(sub({ cancel_at: NOW_SEC + 90 * 86_400 }), PLANS, NOW).willRenew, true);
  assertEquals(toSnapshot(sub({ status: 'canceled' }), PLANS, NOW).willRenew, false);
});

Deno.test('a failed renewal gets grace days from when it was due', () => {
  const dueAt = NOW_SEC - 86_400;
  const pastDue = sub({
    status: 'past_due',
    items: {
      data: [
        {
          price: { id: 'price_monthly' },
          current_period_start: dueAt,
          current_period_end: dueAt + 30 * 86_400,
        },
      ],
    },
  });
  assertEquals(toSnapshot(pastDue, PLANS, NOW).graceEndsAt, dueAt * 1000 + GRACE_DAYS * DAY_MS);
});

Deno.test('reads the period from items (basil) or the subscription (older versions)', () => {
  const legacy = sub({
    current_period_start: NOW_SEC,
    current_period_end: NOW_SEC + 86_400,
    items: { data: [{ price: { id: 'price_monthly' } }] },
  });
  assertEquals(currentPeriod(legacy), { start: NOW, end: NOW + DAY_MS });
  const bare = sub({ items: { data: [{ price: { id: 'price_monthly' } }] } });
  assertEquals(currentPeriod(bare), { start: NOW - 10 * DAY_MS, end: NOW - 10 * DAY_MS });
});

Deno.test('a scheduled downgrade is the schedule’s next phase', () => {
  const renewal = NOW_SEC + 20 * 86_400;
  const scheduled = sub({
    schedule: {
      id: 'sub_sched_1',
      phases: [
        { start_date: NOW_SEC - 300 * 86_400, items: [{ price: 'price_yearly' }] },
        { start_date: renewal, items: [{ price: { id: 'price_monthly' } }] },
      ],
    },
  });
  assertEquals(nextPhase(scheduled, NOW), { priceId: 'price_monthly', startsAt: renewal * 1000 });
  assertEquals(nextPhase(sub({ schedule: 'sub_sched_1' }), NOW), null);
  assertEquals(nextPhase(sub(), NOW), null);
  const next = {
    planId: 'pro_yearly',
    nextPlanId: 'pro_monthly',
    nextChangeAt: renewal * 1000,
  } as const;
  assertEquals(toSnapshot(scheduled, next, NOW).nextChangeAt, renewal * 1000);
});

Deno.test('invoices: which subscription, what kind, how much, where', () => {
  const basil = stripeInvoiceSchema.parse(invoice());
  assertEquals(invoiceSubscriptionId(basil), 'sub_1QxA');
  const older = stripeInvoiceSchema.parse(invoice({ parent: null, subscription: 'sub_old' }));
  assertEquals(invoiceSubscriptionId(older), 'sub_old');
  assertEquals(invoiceSubscriptionId(stripeInvoiceSchema.parse(invoice({ parent: null }))), null);

  const kindOf = (billing_reason: string, amount_paid = 49900) =>
    paidInvoiceKind(stripeInvoiceSchema.parse(invoice({ billing_reason, amount_paid })));
  assertEquals(kindOf('subscription_create'), 'first_payment');
  assertEquals(kindOf('subscription_cycle'), 'renewal');
  assertEquals(kindOf('subscription_update'), 'plan_change');
  assertEquals(kindOf('manual'), 'renewal');
  assertEquals(kindOf('subscription_create', 0), 'status');

  assertEquals(invoiceCountry(basil), 'PK');
  assertEquals(
    invoiceCountry(stripeInvoiceSchema.parse(invoice({ customer_address: null }))),
    null,
  );
  assertEquals(
    invoiceCountry(stripeInvoiceSchema.parse(invoice({ customer_address: { country: 'PAK' } }))),
    null,
  );
});

Deno.test('money comes in the currency’s smallest unit', () => {
  assertEquals(fromMinorUnits(49900, 'pkr'), 499);
  assertEquals(fromMinorUnits(1999, 'USD'), 19.99);
  assertEquals(fromMinorUnits(500, 'jpy'), 500);
  assertEquals(fromMinorUnits(5120, 'KWD'), 5.12);
});

Deno.test('user ids and locales', () => {
  assertEquals(
    firstUserId(null, 'not-a-uuid', '00000000-0000-4000-8000-00000000000a'),
    '00000000-0000-4000-8000-00000000000a',
  );
  assertEquals(firstUserId(undefined, ''), null);
  assertEquals(stripeLocale('en'), 'en');
  assertEquals(stripeLocale('ur'), 'auto');
});
