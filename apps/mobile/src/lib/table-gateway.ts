/** User-owned tables that sync through the generic offline collection. */
export type SyncedTable =
  | 'meal_logs'
  | 'water_logs'
  | 'weight_logs'
  | 'nutrition_goals'
  | 'challenge_joins'
  | 'training_profiles'
  | 'daily_checkins'
  | 'planned_entries';

/**
 * The server side of a synced table. Implementations throw an `AppError` so the queue can tell
 * a retryable failure (no signal) from a permanent one (rejected row). Upserts are keyed by id.
 */
export interface TableGateway {
  upsert(table: SyncedTable, row: { id: string }): Promise<void>;
  remove(table: SyncedTable, id: string): Promise<void>;
  /** The signed-in user's rows (RLS filters them), newest first, for a new device. */
  list(table: SyncedTable): Promise<readonly unknown[]>;
}

/** Prototype mode (no backend configured): accepts writes, has nothing to download. */
export function createMockTableGateway(): TableGateway {
  return {
    upsert: async () => undefined,
    remove: async () => undefined,
    list: async () => [],
  };
}
