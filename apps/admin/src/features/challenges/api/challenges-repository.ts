import { parseChallengeRow, toChallengeRow } from '@fitness/api';
import type { ChallengeEntry } from '@fitness/core';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

const COLUMNS =
  'id, title_en, title_ur, description_en, description_ur, metric, target, starts_on, ends_on, is_published';

export interface ChallengesRepository {
  list(): Promise<readonly ChallengeEntry[]>;
  /** Ids are client UUIDs, so an undone delete restores the same row. */
  create(challenge: ChallengeEntry): Promise<ChallengeEntry>;
  update(challenge: ChallengeEntry): Promise<ChallengeEntry>;
  remove(id: string): Promise<void>;
}

export function createSupabaseChallengesRepository(
  client: AdminSupabaseClient,
): ChallengesRepository {
  return {
    async list() {
      const { data, error } = await client
        .from('challenges')
        .select(COLUMNS)
        .order('starts_on', { ascending: false });
      if (error) throw toAppError(error);
      return data.map(parseChallengeRow);
    },
    async create(challenge) {
      const { data, error } = await client
        .from('challenges')
        .insert(toChallengeRow(challenge))
        .select(COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseChallengeRow(data);
    },
    async update(challenge) {
      const { id, ...changes } = toChallengeRow(challenge);
      const { data, error } = await client
        .from('challenges')
        .update(changes)
        .eq('id', id)
        .select(COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseChallengeRow(data);
    },
    async remove(id) {
      const { error } = await client.from('challenges').delete().eq('id', id);
      if (error) throw toAppError(error);
    },
  };
}
