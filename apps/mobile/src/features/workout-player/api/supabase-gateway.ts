import type { AppSupabaseClient } from '@/lib/supabase';
import { toAppError, type BackendErrorLike } from '@/lib/supabase-errors';

import type { RemoteWorkoutGateway } from './remote-gateway';

const throwIfError = ({ error }: { error: BackendErrorLike | null }) => {
  if (error) throw toAppError(error);
};

/**
 * Sync target backed by Supabase. Upserts are keyed by the client UUID, so a retried write is
 * harmless; `user_id` is filled by the database default (auth.uid()) and guarded by RLS.
 */
export function createSupabaseWorkoutGateway(client: AppSupabaseClient): RemoteWorkoutGateway {
  return {
    async upsertSession(row) {
      throwIfError(await client.from('workout_sessions').upsert(row, { onConflict: 'id' }));
    },
    async upsertSet(row) {
      throwIfError(await client.from('workout_sets').upsert(row, { onConflict: 'id' }));
    },
    async deleteSet(setId) {
      throwIfError(await client.from('workout_sets').delete().eq('id', setId));
    },
  };
}
