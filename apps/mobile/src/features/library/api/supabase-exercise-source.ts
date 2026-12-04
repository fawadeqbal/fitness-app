import { EXERCISE_COLUMNS } from '@fitness/api';

import type { AppSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

import type { ExerciseRowSource } from './exercise-repository';

/** Published library rows (RLS: signed-in users read published exercises only). */
export function createSupabaseExerciseSource(client: AppSupabaseClient): ExerciseRowSource {
  return async () => {
    const { data, error } = await client
      .from('exercises')
      .select(EXERCISE_COLUMNS)
      .eq('is_published', true)
      .order('name_en');
    if (error) throw toAppError(error);
    return data;
  };
}
