// The parts of Stripe's objects we read (API version in client.ts). Unknown fields are ignored,
// so new Stripe fields never break parsing; a missing field we rely on fails loudly instead.
import { z } from 'zod';

import { STRIPE_ID_PATTERN } from './client.ts';

const id = z.string().regex(STRIPE_ID_PATTERN);
/** An id, or the object when it was expanded. */
const ref = z
  .union([id, z.object({ id })])
  .transform((value) => (typeof value === 'string' ? value : value.id));
const metadata = z.record(z.string(), z.string()).nullish();
const unixSeconds = z.number().int().nonnegative();

export const stripeEventSchema = z.object({
  id,
  type: z.string(),
  created: unixSeconds,
  livemode: z.boolean(),
  data: z.object({ object: z.record(z.string(), z.unknown()) }),
});
export type StripeEvent = z.infer<typeof stripeEventSchema>;

export const STRIPE_SUBSCRIPTION_STATUSES = [
  'incomplete',
  'incomplete_expired',
  'trialing',
  'active',
  'past_due',
  'canceled',
  'unpaid',
  'paused',
] as const;
export type StripeSubscriptionStatus = (typeof STRIPE_SUBSCRIPTION_STATUSES)[number];

const schedulePhaseSchema = z.object({
  start_date: unixSeconds,
  items: z.array(z.object({ price: ref })),
});

export const stripeSubscriptionSchema = z.object({
  id,
  customer: ref,
  status: z.enum(STRIPE_SUBSCRIPTION_STATUSES),
  cancel_at_period_end: z.boolean(),
  cancel_at: unixSeconds.nullable(),
  start_date: unixSeconds,
  livemode: z.boolean(),
  metadata,
  // Before the 2025-03-31.basil version the period was on the subscription, since then per item.
  current_period_start: unixSeconds.optional(),
  current_period_end: unixSeconds.optional(),
  items: z.object({
    data: z
      .array(
        z.object({
          price: z.object({ id }),
          current_period_start: unixSeconds.optional(),
          current_period_end: unixSeconds.optional(),
        }),
      )
      .min(1),
  }),
  // Expanded when we read it: a downgrade scheduled for the renewal is its next phase.
  schedule: z
    .union([z.null(), id, z.object({ id, phases: z.array(schedulePhaseSchema) })])
    .optional(),
});
export type StripeSubscription = z.infer<typeof stripeSubscriptionSchema>;

export const stripeCheckoutSessionSchema = z.object({
  mode: z.string(),
  subscription: ref.nullable(),
  customer: ref.nullable(),
  client_reference_id: z.string().nullable(),
});

export const stripeInvoiceSchema = z.object({
  customer: ref.nullable(),
  currency: z.string(),
  amount_paid: z.number().int(),
  billing_reason: z.string().nullable(),
  // Before basil; since then under parent.subscription_details.
  subscription: ref.nullish(),
  parent: z
    .object({
      subscription_details: z.object({ subscription: ref, metadata }).nullish(),
    })
    .nullish(),
  customer_address: z.object({ country: z.string().nullable() }).nullish(),
});
export type StripeInvoice = z.infer<typeof stripeInvoiceSchema>;

export const stripeRefundSchema = z.object({
  amount: z.number().int().nonnegative(),
  currency: z.string(),
  charge: ref.nullable(),
});

export const stripeChargeSchema = z.object({ customer: ref.nullable() });

/** Customers, checkout sessions and portal sessions: only what we keep. */
export const stripeCreatedSchema = z.object({ id });
export const stripeUrlSchema = z.object({ url: z.url({ protocol: /^https$/ }) });
