import type { LibraryExercise } from '@fitness/core';

import { EXERCISE_CATALOGUE } from './exercise-catalogue';

/** The exercise library. The admin-published `exercises` table replaces the bundled list. */
export interface ExerciseRepository {
  list(): Promise<readonly LibraryExercise[]>;
  getById(exerciseId: string): Promise<LibraryExercise | null>;
}

export function createBundledExerciseRepository(
  exercises: readonly LibraryExercise[] = EXERCISE_CATALOGUE,
): ExerciseRepository {
  return {
    list: async () => exercises,
    getById: async (exerciseId) => exercises.find((exercise) => exercise.id === exerciseId) ?? null,
  };
}
