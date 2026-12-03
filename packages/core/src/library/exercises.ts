import type { Equipment, Exercise, LocalizedText, Locale, MuscleId } from '../workout/types';

export type ExerciseLevel = 'beginner' | 'intermediate' | 'advanced';
export const EXERCISE_LEVELS: readonly ExerciseLevel[] = ['beginner', 'intermediate', 'advanced'];
export const EQUIPMENT: readonly Equipment[] = ['none', 'dumbbells', 'gym', 'bands'];

/** A library entry: an exercise plus how-to steps and a difficulty. */
export interface LibraryExercise extends Exercise {
  readonly level: ExerciseLevel;
  readonly steps: readonly LocalizedText[];
}

export interface ExerciseFilter {
  readonly muscle?: MuscleId | undefined;
  readonly equipment?: Equipment | undefined;
  readonly level?: ExerciseLevel | undefined;
  readonly query?: string | undefined;
}

const trains = (exercise: Exercise, muscle: MuscleId): boolean =>
  exercise.primaryMuscles.includes(muscle) || exercise.secondaryMuscles.includes(muscle);

const matchesQuery = (exercise: Exercise, query: string): boolean => {
  const needle = query.trim().toLocaleLowerCase();
  return (
    needle === '' ||
    Object.values(exercise.name).some((name) => name.toLocaleLowerCase().includes(needle))
  );
};

/**
 * Filters the library. With a muscle, moves that train it as a primary muscle come first.
 * Otherwise the list is sorted by name in the person's language.
 */
export const filterExercises = <T extends LibraryExercise>(
  exercises: readonly T[],
  filter: ExerciseFilter,
  locale: Locale,
): T[] => {
  const { muscle, equipment, level, query = '' } = filter;
  const matches = exercises.filter(
    (exercise) =>
      (muscle === undefined || trains(exercise, muscle)) &&
      (equipment === undefined || exercise.equipment === equipment) &&
      (level === undefined || exercise.level === level) &&
      matchesQuery(exercise, query),
  );
  const isPrimary = (exercise: T) =>
    muscle ? Number(exercise.primaryMuscles.includes(muscle)) : 0;
  return matches.sort(
    (a, b) => isPrimary(b) - isPrimary(a) || a.name[locale].localeCompare(b.name[locale], locale),
  );
};
