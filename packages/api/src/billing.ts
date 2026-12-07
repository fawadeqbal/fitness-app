// Contract for the `billing` Edge Function: what the app may ask for and what it gets back.
// The Edge Functions (Deno) import this file too, with `@fitness/core` mapped to
// packages/core/src/billing/plans.ts, so import only plans.ts exports from core here.
import { PRO_PLANS, PROVIDER_ID_PATTERN } from '@fitness/core';
import { z } from 'zod';

const provider = z.string().regex(PROVIDER_ID_PATTERN);
const locale = z.enum(['en', 'ur']);

/**
 * checkout: a hosted payment page for a new plan with one provider.
 * manage: the provider's page to change plan or card, or cancel.
 * cancel_for_deletion: stop every plan that renews, before the account is deleted.
 */
export const billingRequestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('checkout'), planId: z.enum(PRO_PLANS), provider, locale }),
  z.object({ action: z.literal('manage'), locale }),
  z.object({ action: z.literal('cancel_for_deletion') }),
]);

export type BillingRequest = z.infer<typeof billingRequestSchema>;

/** checkout and manage: the page to open in the browser. */
export const billingLinkSchema = z.object({ url: z.url({ protocol: /^https$/ }) });
/** cancel_for_deletion: how many plans were stopped. */
export const billingCancelSchema = z.object({ cancelled: z.number().int().min(0) });

/** What the function answers with a 2xx status: the result under `data`. */
export const billingLinkResponseSchema = z.object({ data: billingLinkSchema });
export const billingCancelResponseSchema = z.object({ data: billingCancelSchema });

/**
 * Why the function said no. unavailable: payments are not set up (no keys or no price);
 * conflict: the person already has a plan (manage it instead); manage_in_store: the plan was
 * bought in an app store, which is the only place it can be cancelled.
 */
export const BILLING_ERROR_CODES = [
  'auth',
  'validation',
  'not_found',
  'unavailable',
  'conflict',
  'manage_in_store',
  'unknown',
] as const;
export type BillingErrorCode = (typeof BILLING_ERROR_CODES)[number];

export const billingErrorSchema = z.object({
  error: z.object({ code: z.enum(BILLING_ERROR_CODES), message: z.string() }),
});
