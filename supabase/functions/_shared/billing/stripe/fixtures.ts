// Stripe-shaped test data (API version in client.ts). Test-only.
export const USER = '00000000-0000-4000-8000-00000000000a';
export const NOW = Date.parse('2026-12-06T10:00:00Z');
const DAY_SEC = 86_400;
export const NOW_SEC = NOW / 1000;

export const subscription = (overrides: Record<string, unknown> = {}) => ({
  id: 'sub_1QxA',
  object: 'subscription',
  customer: 'cus_1QxA',
  status: 'active',
  cancel_at_period_end: false,
  cancel_at: null,
  start_date: NOW_SEC - 10 * DAY_SEC,
  livemode: false,
  metadata: { user_id: USER, plan_id: 'pro_monthly' },
  items: {
    object: 'list',
    data: [
      {
        id: 'si_1',
        price: { id: 'price_monthly', unit_amount: 49900, currency: 'pkr' },
        current_period_start: NOW_SEC - 10 * DAY_SEC,
        current_period_end: NOW_SEC + 20 * DAY_SEC,
      },
    ],
  },
  schedule: null,
  ...overrides,
});

export const invoice = (overrides: Record<string, unknown> = {}) => ({
  id: 'in_1QxA',
  object: 'invoice',
  customer: 'cus_1QxA',
  currency: 'pkr',
  amount_paid: 49900,
  billing_reason: 'subscription_cycle',
  parent: {
    type: 'subscription_details',
    subscription_details: { subscription: 'sub_1QxA', metadata: { user_id: USER } },
  },
  customer_address: { country: 'PK' },
  ...overrides,
});

export const event = (type: string, object: unknown, overrides: Record<string, unknown> = {}) => ({
  id: 'evt_1QxA',
  object: 'event',
  type,
  created: NOW_SEC - 5,
  livemode: false,
  api_version: '2025-08-27.basil',
  data: { object },
  ...overrides,
});

export const DAY_MS = DAY_SEC * 1000;
