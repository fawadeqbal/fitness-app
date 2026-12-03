import { adminAnalyticsSchema, type AdminAnalytics } from '@fitness/api';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

export interface AnalyticsRepository {
  /** Funnel, weekly retention cohorts and feature use as of `asOfMs`, over `weeks` weeks. */
  load(asOfMs: number, weeks: number): Promise<AdminAnalytics>;
}

export function createSupabaseAnalyticsRepository(
  client: AdminSupabaseClient,
): AnalyticsRepository {
  return {
    async load(asOfMs, weeks) {
      const { data, error } = await client.rpc('admin_analytics', {
        as_of: new Date(asOfMs).toISOString(),
        weeks,
      });
      if (error) throw toAppError(error);
      return adminAnalyticsSchema.parse(data);
    },
  };
}
