import type { WorkoutSessionRow, WorkoutSetRow } from '@fitness/api';

/**
 * The server side of workout sync. Implementations throw an `AppError` on failure so the queue
 * can tell a retryable problem (no signal) from a permanent one (rejected row).
 * Writes are upserts keyed by client UUID, so sending the same row twice is harmless.
 */
export interface RemoteWorkoutGateway {
  upsertSession(row: WorkoutSessionRow): Promise<void>;
  upsertSet(row: WorkoutSetRow): Promise<void>;
  deleteSet(setId: string): Promise<void>;
}

/** Prototype phase: accepts everything. The Supabase gateway (with RLS) replaces it. */
export function createMockGateway(): RemoteWorkoutGateway {
  return {
    upsertSession: async () => undefined,
    upsertSet: async () => undefined,
    deleteSet: async () => undefined,
  };
}
