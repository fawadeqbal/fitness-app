import { parseExerciseRow, toExerciseRow } from '@fitness/api';
import type { ExerciseEntry } from '@fitness/core';

import type { AdminSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

const COLUMNS =
  'id, name_en, name_ur, tip_en, tip_ur, primary_muscles, secondary_muscles, equipment, level, set_kind, is_published';

export interface ExercisesRepository {
  /** The whole library, drafts included (admins only, by RLS). A few hundred rows at most. */
  list(): Promise<readonly ExerciseEntry[]>;
  create(entry: ExerciseEntry): Promise<ExerciseEntry>;
  update(entry: ExerciseEntry): Promise<ExerciseEntry>;
  remove(id: string): Promise<void>;
}

export function createSupabaseExercisesRepository(
  client: AdminSupabaseClient,
): ExercisesRepository {
  return {
    async list() {
      const { data, error } = await client.from('exercises').select(COLUMNS).order('name_en');
      if (error) throw toAppError(error);
      return data.map(parseExerciseRow);
    },
    async create(entry) {
      const { data, error } = await client
        .from('exercises')
        .insert(toExerciseRow(entry))
        .select(COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseExerciseRow(data);
    },
    async update(entry) {
      const { id, ...changes } = toExerciseRow(entry);
      const { data, error } = await client
        .from('exercises')
        .update(changes)
        .eq('id', id)
        .select(COLUMNS)
        .single();
      if (error) throw toAppError(error);
      return parseExerciseRow(data);
    },
    async remove(id) {
      const { error } = await client.from('exercises').delete().eq('id', id);
      if (error) throw toAppError(error);
    },
  };
}
