import type { Exercise, LocalizedText, Locale, MuscleId, SetKind } from '../workout/types';
import {
  EXERCISE_CATEGORIES,
  MOVEMENT_PATTERNS,
  type ExerciseCategory,
  type KitItem,
  type MovementPattern,
  type ExercisePlace,
} from './taxonomy';

export type ExerciseLevel = 'beginner' | 'intermediate' | 'advanced';
export const EXERCISE_LEVELS: readonly ExerciseLevel[] = ['beginner', 'intermediate', 'advanced'];

/** A common mistake and how to fix it. */
export interface ExerciseMistake {
  readonly title: LocalizedText;
  readonly fix: LocalizedText;
}

/** A library entry: an exercise plus how it is organised and how to do it. */
export interface LibraryExercise extends Exercise {
  readonly level: ExerciseLevel;
  readonly category: ExerciseCategory;
  readonly pattern: MovementPattern;
  /** Detailed kit; empty means bodyweight. `equipment` is the coarse class derived from it. */
  readonly kit: readonly KitItem[];
  readonly places: readonly ExercisePlace[];
  readonly setKind: SetKind;
  readonly steps: readonly LocalizedText[];
  readonly mistakes: readonly ExerciseMistake[];
  /** Versions of one move share a family, shown as "Other ways to do it". */
  readonly family: string | null;
  /** The motion the 3D body plays. `null` means the exercise's own id. */
  readonly motionId: string | null;
}

/** `none` matches moves that need nothing but (at most) a mat. */
export type KitFilter = KitItem | 'none';

export interface ExerciseFilter {
  readonly muscle?: MuscleId | undefined;
  readonly category?: ExerciseCategory | undefined;
  readonly pattern?: MovementPattern | undefined;
  readonly kit?: KitFilter | undefined;
  readonly place?: ExercisePlace | undefined;
  readonly level?: ExerciseLevel | undefined;
  readonly query?: string | undefined;
}

export const needsNoKit = (exercise: Pick<LibraryExercise, 'kit'>): boolean =>
  exercise.kit.every((item) => item === 'mat');

const trains = (exercise: Exercise, muscle: MuscleId): boolean =>
  exercise.primaryMuscles.includes(muscle) || exercise.secondaryMuscles.includes(muscle);

const matchesKit = (exercise: LibraryExercise, kit: KitFilter): boolean =>
  kit === 'none' ? needsNoKit(exercise) : exercise.kit.includes(kit);

const matchesQuery = (exercise: Exercise, query: string): boolean => {
  const needle = query.trim().toLocaleLowerCase();
  return (
    needle === '' ||
    Object.values(exercise.name).some((name) => name.toLocaleLowerCase().includes(needle))
  );
};

const matches = (exercise: LibraryExercise, filter: ExerciseFilter): boolean => {
  const { muscle, category, pattern, kit, place, level, query = '' } = filter;
  return (
    (muscle === undefined || trains(exercise, muscle)) &&
    (category === undefined || exercise.category === category) &&
    (pattern === undefined || exercise.pattern === pattern) &&
    (kit === undefined || matchesKit(exercise, kit)) &&
    (place === undefined || exercise.places.includes(place)) &&
    (level === undefined || exercise.level === level) &&
    matchesQuery(exercise, query)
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
  const { muscle } = filter;
  const isPrimary = (exercise: T) =>
    muscle ? Number(exercise.primaryMuscles.includes(muscle)) : 0;
  return exercises
    .filter((exercise) => matches(exercise, filter))
    .sort(
      (a, b) => isPrimary(b) - isPrimary(a) || a.name[locale].localeCompare(b.name[locale], locale),
    );
};

export type ExerciseGrouping = 'category' | 'pattern';

export interface ExerciseGroup<K extends string, T> {
  readonly key: K;
  readonly exercises: readonly T[];
}

const groupBy = <K extends string, T>(
  exercises: readonly T[],
  order: readonly K[],
  keyOf: (exercise: T) => K,
): ExerciseGroup<K, T>[] =>
  order
    .map((key) => ({ key, exercises: exercises.filter((exercise) => keyOf(exercise) === key) }))
    .filter((group) => group.exercises.length > 0);

/** Sections for a list, in the taxonomy's order, keeping each section's existing order. */
export const groupByCategory = <T extends LibraryExercise>(exercises: readonly T[]) =>
  groupBy(exercises, EXERCISE_CATEGORIES, (exercise) => exercise.category);

export const groupByPattern = <T extends LibraryExercise>(exercises: readonly T[]) =>
  groupBy(exercises, MOVEMENT_PATTERNS, (exercise) => exercise.pattern);

/** Other versions of the same move (same family), easiest first. */
export const variationsOf = <T extends LibraryExercise>(exercise: T, library: readonly T[]): T[] =>
  exercise.family === null
    ? []
    : library
        .filter((other) => other.family === exercise.family && other.id !== exercise.id)
        .sort((a, b) => EXERCISE_LEVELS.indexOf(a.level) - EXERCISE_LEVELS.indexOf(b.level));

/** Whether `other` is easier (-1), the same (0) or harder (1) than `exercise`. */
export const compareLevel = (exercise: LibraryExercise, other: LibraryExercise): -1 | 0 | 1 =>
  Math.sign(EXERCISE_LEVELS.indexOf(other.level) - EXERCISE_LEVELS.indexOf(exercise.level)) as
    -1 | 0 | 1;

/** Content not yet translated is stored empty; people see the English until it is. */
export const withEnglishFallback = (text: LocalizedText): LocalizedText => ({
  en: text.en,
  ur: text.ur.trim() === '' ? text.en : text.ur,
});
