import {
  BILLING_PRICE_COLUMNS,
  parseBillingPrice,
  parseBillingPrices,
  parsePlanSettingsRow,
  PLAN_SETTINGS_COLUMNS,
  toBillingPriceInsert,
  toPlanSettingsPatch,
  type PlanSettingsPatch,
} from '@fitness/api';
import type { PlanPrice, PlanSettings } from '@fitness/core';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

/** What Free and Pro get, the paywall switch (plan_settings) and the prices (billing_prices). */
export interface PlansRepository {
  settings(): Promise<PlanSettings>;
  /** Changes only the settings in `patch`. */
  saveSettings(patch: PlanSettingsPatch): Promise<PlanSettings>;
  /** Every price, on sale or not. Prices are never deleted, only taken off sale. */
  prices(): Promise<readonly PlanPrice[]>;
  addPrice(price: Omit<PlanPrice, 'id'>): Promise<PlanPrice>;
  /** Putting a price on sale takes the plan's other price with that provider off sale. */
  setPriceOnSale(priceId: string, isOnSale: boolean): Promise<void>;
}

export function createSupabasePlansRepository(client: AdminSupabaseClient): PlansRepository {
  return {
    async settings() {
      const { data, error } = await client
        .from('plan_settings')
        .select(PLAN_SETTINGS_COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parsePlanSettingsRow(data);
    },
    async saveSettings(patch) {
      const { data, error } = await client
        .from('plan_settings')
        .update(toPlanSettingsPatch(patch))
        .eq('id', true)
        .select(PLAN_SETTINGS_COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parsePlanSettingsRow(data);
    },
    async prices() {
      const { data, error } = await client
        .from('billing_prices')
        .select(BILLING_PRICE_COLUMNS)
        .order('plan_id')
        .order('provider')
        .order('created_at', { ascending: false });
      if (error) throw toAppError(error);
      return parseBillingPrices(data);
    },
    async addPrice(price) {
      const { data, error } = await client
        .from('billing_prices')
        .insert(toBillingPriceInsert(price))
        .select(BILLING_PRICE_COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseBillingPrice(data);
    },
    async setPriceOnSale(priceId, isOnSale) {
      // Selecting the row back turns "no such price" into an error instead of a silent no-op.
      const { error } = await client
        .from('billing_prices')
        .update({ is_active: isOnSale })
        .eq('id', priceId)
        .select('id')
        .single();
      if (error) throw toAppError(error);
    },
  };
}
