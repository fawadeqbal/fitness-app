import type { AppSupabaseClient } from './supabase';
import { toAppError, type BackendErrorLike } from './supabase-errors';
import type { SyncedTable, TableGateway } from './table-gateway';

const throwIfError = ({ error }: { error: BackendErrorLike | null }) => {
  if (error) throw toAppError(error);
};

/** Rows downloaded on a new device: enough history for charts, capped to keep start-up quick. */
const DOWNLOAD_LIMIT = 2000;
const ORDER_COLUMN: Readonly<Record<SyncedTable, string>> = {
  meal_logs: 'logged_at',
  water_logs: 'logged_at',
  weight_logs: 'measured_at',
  nutrition_goals: 'updated_at',
  challenge_joins: 'joined_at',
  training_profiles: 'updated_at',
  daily_checkins: 'day',
  planned_entries: 'day',
};

/**
 * Supabase-backed sync for the user-owned tables. `user_id` comes from the column default
 * (auth.uid()) and RLS guards every row, so the client never sends or trusts a user id.
 * Rows are validated with Zod by the collection that owns them, not here.
 */
export function createSupabaseTableGateway(client: AppSupabaseClient): TableGateway {
  // The table name is checked by the SyncedTable union; rows are validated by each collection.
  const table = (name: SyncedTable) => client.from(name as 'meal_logs');
  return {
    async upsert(name, row) {
      throwIfError(await table(name).upsert(row as never, { onConflict: 'id' }));
    },
    async remove(name, id) {
      throwIfError(await table(name).delete().eq('id', id));
    },
    async list(name) {
      const result = await table(name)
        .select('*')
        .order(ORDER_COLUMN[name] as 'logged_at', { ascending: false })
        .limit(DOWNLOAD_LIMIT);
      throwIfError(result);
      return result.data ?? [];
    },
  };
}
