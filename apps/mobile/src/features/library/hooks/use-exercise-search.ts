import { COMMON_EXERCISES, filterExercises, type LibraryExercise } from '@fitness/core';

import { useExercises } from './use-exercises';
import { useLibraryLabels } from './use-library-labels';

/** Enough to scan on a phone; typing narrows it further. */
const MAX_RESULTS = 40;

/**
 * Moves to pick from (planner, log anytime): the common gym moves before anything is typed,
 * then everything whose name matches, in the person's language.
 */
export function useExerciseSearch(query: string) {
  const { locale } = useLibraryLabels();
  const exercises = useExercises();
  const library = exercises.data ?? [];
  const results: readonly LibraryExercise[] =
    query.trim() === ''
      ? COMMON_EXERCISES.flatMap(({ id }) => library.filter((exercise) => exercise.id === id))
      : filterExercises(library, { query }, locale).slice(0, MAX_RESULTS);
  return {
    results,
    library,
    isPending: exercises.isPending,
    isError: exercises.isError,
    refetch: () => void exercises.refetch(),
  };
}
