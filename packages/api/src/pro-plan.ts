import {
  PLAN_LIMITS,
  PLAN_STATES,
  PRO_PLANS,
  PROVIDER_ID_PATTERN,
  type MyPlan,
  type PlanPrice,
  type PlanSettings,
} from '@fitness/core';
import { z } from 'zod';

import { timestamp } from './zod-fields';

const planId = z.enum(PRO_PLANS);
const whole = z.number().int().min(0);

/** Result of `my_plan()`: what the server decided the signed-in person may use. */
export const myPlanSchema = z.object({
  is_pro: z.boolean(),
  paywall_enabled: z.boolean(),
  coach_replies_per_day: whole,
  history_days: whole.nullable(),
  trial_days: whole,
  is_trial_eligible: z.boolean(),
  subscription: z
    .object({
      provider: z.string(),
      plan_id: planId.nullable(),
      state: z.enum(PLAN_STATES),
      will_renew: z.boolean(),
      started_at: timestamp,
      period_ends_at: timestamp,
      grace_ends_at: timestamp.nullable(),
      next_plan_id: planId.nullable(),
      next_change_at: timestamp.nullable(),
    })
    .nullable(),
  gift_ends_at: timestamp.nullable(),
});

export const parseMyPlan = (input: unknown): MyPlan => {
  const p = myPlanSchema.parse(input);
  const s = p.subscription;
  return {
    isPro: p.is_pro,
    isPaywallOn: p.paywall_enabled,
    coachRepliesPerDay: p.coach_replies_per_day,
    historyDays: p.history_days,
    trialDays: p.trial_days,
    isTrialEligible: p.is_trial_eligible,
    subscription: s && {
      provider: s.provider,
      planId: s.plan_id,
      state: s.state,
      willRenew: s.will_renew,
      startedAt: s.started_at,
      periodEndsAt: s.period_ends_at,
      graceEndsAt: s.grace_ends_at,
      nextPlanId: s.next_plan_id,
      nextChangeAt: s.next_change_at,
    },
    giftEndsAt: p.gift_ends_at,
  };
};

/** `plan_settings` row (one row; staff change it in the admin). */
export const planSettingsRowSchema = z.object({
  paywall_enabled: z.boolean(),
  free_coach_replies_per_day: whole.max(PLAN_LIMITS.freeCoachRepliesMax),
  pro_coach_replies_per_day: z.number().int().min(1).max(PLAN_LIMITS.proCoachRepliesMax),
  free_history_days: z
    .number()
    .int()
    .min(PLAN_LIMITS.historyDaysMin)
    .max(PLAN_LIMITS.historyDaysMax),
  trial_days: whole.max(PLAN_LIMITS.trialDaysMax),
  updated_at: z.string(),
});

export type PlanSettingsRow = z.infer<typeof planSettingsRowSchema>;
/** The columns staff may change (column-level grant in the migration). */
export type PlanSettingsUpdate = Omit<PlanSettingsRow, 'updated_at'>;

export const PLAN_SETTINGS_COLUMNS =
  'paywall_enabled, free_coach_replies_per_day, pro_coach_replies_per_day, free_history_days, trial_days, updated_at';

export const parsePlanSettingsRow = (input: unknown): PlanSettings => {
  const row = planSettingsRowSchema.parse(input);
  const updatedAt = Date.parse(row.updated_at);
  return {
    paywallEnabled: row.paywall_enabled,
    freeCoachRepliesPerDay: row.free_coach_replies_per_day,
    proCoachRepliesPerDay: row.pro_coach_replies_per_day,
    freeHistoryDays: row.free_history_days,
    trialDays: row.trial_days,
    updatedAt: Number.isNaN(updatedAt) ? null : updatedAt,
  };
};

/** Settings to change; anything left out keeps its stored value. */
export type PlanSettingsPatch = Partial<Omit<PlanSettings, 'updatedAt'>>;

/**
 * Only the columns being changed, so two admins changing different settings (say, one the
 * paywall and one the trial length) never undo each other's change.
 */
export const toPlanSettingsPatch = (patch: PlanSettingsPatch): Partial<PlanSettingsUpdate> => ({
  ...(patch.paywallEnabled === undefined ? {} : { paywall_enabled: patch.paywallEnabled }),
  ...(patch.freeCoachRepliesPerDay === undefined
    ? {}
    : { free_coach_replies_per_day: patch.freeCoachRepliesPerDay }),
  ...(patch.proCoachRepliesPerDay === undefined
    ? {}
    : { pro_coach_replies_per_day: patch.proCoachRepliesPerDay }),
  ...(patch.freeHistoryDays === undefined ? {} : { free_history_days: patch.freeHistoryDays }),
  ...(patch.trialDays === undefined ? {} : { trial_days: patch.trialDays }),
});

/** `billing_prices` row. People see the prices on sale; staff see every price. */
export const billingPriceRowSchema = z.object({
  id: z.uuid(),
  plan_id: planId,
  provider: z.string().regex(PROVIDER_ID_PATTERN),
  provider_price_id: z.string().min(1).max(PLAN_LIMITS.providerIdMaxLength),
  amount: z.number().positive(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  is_active: z.boolean(),
});

export type BillingPriceRow = z.infer<typeof billingPriceRowSchema>;
/** What staff fill in to add a price (the id comes from the database). */
export type BillingPriceInsert = Omit<BillingPriceRow, 'id'>;

export const BILLING_PRICE_COLUMNS =
  'id, plan_id, provider, provider_price_id, amount, currency, is_active';

const toPlanPrice = (row: BillingPriceRow): PlanPrice => ({
  id: row.id,
  planId: row.plan_id,
  provider: row.provider,
  providerPriceId: row.provider_price_id,
  amount: row.amount,
  currency: row.currency,
  isActive: row.is_active,
});

export const parseBillingPrice = (input: unknown): PlanPrice =>
  toPlanPrice(billingPriceRowSchema.parse(input));

export const parseBillingPrices = (input: unknown): readonly PlanPrice[] =>
  z.array(billingPriceRowSchema).parse(input).map(toPlanPrice);

export const toBillingPriceInsert = (price: Omit<PlanPrice, 'id'>): BillingPriceInsert => ({
  plan_id: price.planId,
  provider: price.provider,
  provider_price_id: price.providerPriceId.trim(),
  amount: price.amount,
  currency: price.currency.toUpperCase(),
  is_active: price.isActive,
});
