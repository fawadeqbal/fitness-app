import {
  parseAuditEntries,
  parseDashboardStats,
  type AuditEntry,
  type DashboardStats,
} from '@fitness/api';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

export interface StatsRepository {
  /** KPIs as of `asOfMs`, with one point per day for the last `days` days. */
  dashboard(asOfMs: number, days: number): Promise<DashboardStats>;
  recentActivity(limit: number): Promise<readonly AuditEntry[]>;
}

export function createSupabaseStatsRepository(client: AdminSupabaseClient): StatsRepository {
  return {
    async dashboard(asOfMs, days) {
      const { data, error } = await client.rpc('admin_dashboard_stats', {
        as_of: new Date(asOfMs).toISOString(),
        days,
      });
      if (error) throw toAppError(error);
      return parseDashboardStats(data);
    },
    async recentActivity(limit) {
      const { data, error } = await client
        .from('admin_audit_log')
        .select('id, actor_id, action, target_type, target_id, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw toAppError(error);
      return parseAuditEntries(data);
    },
  };
}
