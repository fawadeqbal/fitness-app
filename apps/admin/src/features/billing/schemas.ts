import { PLAN_LIMITS, PRO_PLANS, type PlanPrice, type PlanSettings } from '@fitness/core';
import { z } from 'zod';

/** A whole number in a range. The message is an i18n key that takes {{min}} and {{max}}. */
const wholeNumber = (range: { min: number; max: number }, error: string) =>
  z.coerce
    .number<string | number>({ error })
    .int({ error })
    .min(range.min, { error })
    .max(range.max, { error });

/** Gift Pro form. Messages are i18n keys. */
export const GIFT_DAYS = { min: 1, max: PLAN_LIMITS.giftDaysMax } as const;
const DEFAULT_GIFT_DAYS = 30;

export const giftFormSchema = z.object({
  days: wholeNumber(GIFT_DAYS, 'personPlan.daysInvalid'),
  reason: z
    .string()
    .trim()
    .min(1, { error: 'common.required' })
    .max(PLAN_LIMITS.giftReasonMaxLength, { error: 'common.tooLong' }),
});

export type GiftFormInput = z.input<typeof giftFormSchema>;
export type GiftForm = z.output<typeof giftFormSchema>;
export const EMPTY_GIFT_FORM: GiftFormInput = { days: DEFAULT_GIFT_DAYS, reason: '' };

/** What Free and Pro get. The ranges match the database checks. */
export const LIMIT_RANGES = {
  freeCoachRepliesPerDay: { min: 0, max: PLAN_LIMITS.freeCoachRepliesMax },
  proCoachRepliesPerDay: { min: 1, max: PLAN_LIMITS.proCoachRepliesMax },
  freeHistoryDays: { min: PLAN_LIMITS.historyDaysMin, max: PLAN_LIMITS.historyDaysMax },
  trialDays: { min: 0, max: PLAN_LIMITS.trialDaysMax },
} as const;

const RANGE_ERROR = 'plans.fields.wholeNumber';

export const limitsFormSchema = z
  .object({
    freeCoachRepliesPerDay: wholeNumber(LIMIT_RANGES.freeCoachRepliesPerDay, RANGE_ERROR),
    proCoachRepliesPerDay: wholeNumber(LIMIT_RANGES.proCoachRepliesPerDay, RANGE_ERROR),
    freeHistoryDays: wholeNumber(LIMIT_RANGES.freeHistoryDays, RANGE_ERROR),
    trialDays: wholeNumber(LIMIT_RANGES.trialDays, RANGE_ERROR),
  })
  .refine((form) => form.proCoachRepliesPerDay >= form.freeCoachRepliesPerDay, {
    path: ['proCoachRepliesPerDay'],
    error: 'plans.fields.proBelowFree',
  });

export type LimitsFormInput = z.input<typeof limitsFormSchema>;
export type LimitsForm = z.output<typeof limitsFormSchema>;

export const toLimitsForm = (settings: PlanSettings): LimitsForm => ({
  freeCoachRepliesPerDay: settings.freeCoachRepliesPerDay,
  proCoachRepliesPerDay: settings.proCoachRepliesPerDay,
  freeHistoryDays: settings.freeHistoryDays,
  trialDays: settings.trialDays,
});

/**
 * Payment providers with an adapter in supabase/functions/_shared/billing. Add one here when
 * its adapter lands; the database accepts any provider id.
 */
export const PRICE_PROVIDERS = ['stripe'] as const;
export type PriceProvider = (typeof PRICE_PROVIDERS)[number];

export const isPriceProvider = (value: string): value is PriceProvider =>
  (PRICE_PROVIDERS as readonly string[]).includes(value);

/** billing_prices.amount is numeric(12, 2): up to 10 whole digits and 2 decimals. */
const AMOUNT_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
const AMOUNT_ERROR = 'plans.priceFields.amountInvalid';

export const priceFormSchema = z.object({
  planId: z.enum(PRO_PLANS),
  provider: z.enum(PRICE_PROVIDERS),
  providerPriceId: z
    .string()
    .trim()
    .min(1, { error: 'common.required' })
    .max(PLAN_LIMITS.providerIdMaxLength, { error: 'common.tooLong' }),
  amount: z
    .string()
    .trim()
    .regex(AMOUNT_PATTERN, { error: AMOUNT_ERROR })
    .transform(Number)
    .refine((amount) => amount > 0, { error: AMOUNT_ERROR }),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(CURRENCY_PATTERN, { error: 'plans.priceFields.currencyInvalid' }),
  isActive: z.boolean(),
});

export type PriceFormInput = z.input<typeof priceFormSchema>;
export type PriceForm = z.output<typeof priceFormSchema>;

export const EMPTY_PRICE_FORM: PriceFormInput = {
  planId: 'pro_monthly',
  provider: 'stripe',
  providerPriceId: '',
  amount: '',
  currency: 'PKR',
  isActive: true,
};

export const fromPriceForm = (form: PriceForm): Omit<PlanPrice, 'id'> => ({ ...form });
