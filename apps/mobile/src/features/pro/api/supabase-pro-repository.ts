import {
  BILLING_PRICE_COLUMNS,
  billingCancelResponseSchema,
  billingErrorSchema,
  billingLinkResponseSchema,
  parseBillingPrices,
  parseMyPlan,
  parsePlanSettingsRow,
  PLAN_SETTINGS_COLUMNS,
  type BillingErrorCode,
  type BillingRequest,
} from '@fitness/api';
import { appError, type AppError, type AppErrorCode } from '@fitness/core';

import type { AppSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

import type { ProRepository } from './pro-repository';

/** What each refusal of the billing function means in the app: a code and the words to show. */
const REFUSALS: Readonly<Record<BillingErrorCode, readonly [AppErrorCode, string]>> = {
  auth: ['auth', 'errors.auth'],
  validation: ['validation', 'errors.validation'],
  not_found: ['not_found', 'pro.errors.noPlan'],
  unavailable: ['unknown', 'pro.errors.unavailable'],
  conflict: ['validation', 'pro.errors.conflict'],
  manage_in_store: ['validation', 'pro.errors.manageInStore'],
  unknown: ['unknown', 'errors.unknown'],
};

type BillingAnswer =
  | { readonly ok: true; readonly data: unknown }
  | { readonly ok: false; readonly code: BillingErrorCode | 'network'; readonly cause: unknown };

/** Calls the billing function; a refusal comes back as its typed `{ error: { code } }` body. */
async function askBilling(client: AppSupabaseClient, body: BillingRequest): Promise<BillingAnswer> {
  const { data, error } = await client.functions.invoke('billing', { body });
  if (!error) return { ok: true, data };
  const context = (error as { context?: unknown }).context;
  if (!(context instanceof Response)) return { ok: false, code: 'network', cause: error };
  const refusal = billingErrorSchema.safeParse(await context.json().catch(() => null));
  return { ok: false, code: refusal.success ? refusal.data.error.code : 'unknown', cause: error };
}

function refusalError(code: BillingErrorCode | 'network', cause: unknown): AppError {
  if (code === 'network') return appError('network', cause);
  const [appCode, messageKey] = REFUSALS[code];
  return appError(appCode, cause, messageKey);
}

/** An answer the app can't read is the server's fault, never the person's. */
function read<T>(parse: (input: unknown) => T, input: unknown): T {
  try {
    return parse(input);
  } catch (cause) {
    throw appError('unknown', cause);
  }
}

const parseLink = (input: unknown) => billingLinkResponseSchema.parse(input).data.url;

/** The plan from `my_plan()`, prices and settings by RLS, and payment links from `billing`. */
export function createSupabaseProRepository(client: AppSupabaseClient): ProRepository {
  const link = async (body: BillingRequest) => {
    const answer = await askBilling(client, body);
    if (!answer.ok) throw refusalError(answer.code, answer.cause);
    return read(parseLink, answer.data);
  };
  return {
    async myPlan() {
      const { data, error } = await client.rpc('my_plan');
      if (error) throw toAppError(error);
      return read(parseMyPlan, data);
    },
    async offer() {
      const [prices, settings] = await Promise.all([
        client.from('billing_prices').select(BILLING_PRICE_COLUMNS).eq('is_active', true),
        client.from('plan_settings').select(PLAN_SETTINGS_COLUMNS).single(),
      ]);
      if (prices.error) throw toAppError(prices.error);
      if (settings.error) throw toAppError(settings.error);
      return {
        prices: read(parseBillingPrices, prices.data),
        settings: read(parsePlanSettingsRow, settings.data),
      };
    },
    checkoutUrl: (request) => link({ action: 'checkout', ...request }),
    manageUrl: (locale) => link({ action: 'manage', locale }),
    async cancelForDeletion() {
      const answer = await askBilling(client, { action: 'cancel_for_deletion' });
      if (answer.ok) {
        read((input) => billingCancelResponseSchema.parse(input), answer.data);
        return 'cancelled';
      }
      if (answer.code === 'manage_in_store') return 'cancel_in_store';
      throw refusalError(answer.code, answer.cause);
    },
  };
}
