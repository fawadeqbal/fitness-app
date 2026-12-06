import { adminTrafficSchema, type AdminTraffic } from '@fitness/api';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

export interface TrafficRepository {
  /** Marketing-site traffic for the `days` days up to `asOfMs` (ADR-007). */
  load(asOfMs: number, days: number): Promise<AdminTraffic>;
}

export function createSupabaseTrafficRepository(client: AdminSupabaseClient): TrafficRepository {
  return {
    async load(asOfMs, days) {
      const { data, error } = await client.rpc('admin_traffic', {
        as_of: new Date(asOfMs).toISOString(),
        days,
      });
      if (error) throw toAppError(error);
      return adminTrafficSchema.parse(data);
    },
  };
}
