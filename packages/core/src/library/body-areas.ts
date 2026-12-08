import type { HeatLevel } from '../progress/muscle-load';
import type { MuscleId } from '../workout/types';
import { BODY_AREAS, COMMON_EXERCISES, hasGymKitFor, type BodyArea } from './common';
import type { LibraryExercise } from './exercises';
import type { ExerciseCategory, KitItem } from './taxonomy';

/** The body areas you can tap on the muscle map. Cardio has no muscles: it is a chip only. */
export type MapArea = Exclude<BodyArea, 'cardio'>;

/** Which muscles make up each area on the map. Every muscle sits in exactly one area. */
export const AREA_MUSCLES: Readonly<Record<MapArea, readonly MuscleId[]>> = {
  chest: ['chest'],
  back: ['lats', 'traps', 'lowerBack'],
  shoulders: ['shoulders'],
  arms: ['biceps', 'triceps', 'forearms'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  core: ['abs', 'obliques'],
};

const MAP_AREAS = BODY_AREAS.filter((area): area is MapArea => area !== 'cardio');

/** The area a muscle belongs to, e.g. a tap on the biceps opens Arms. */
export const areaOfMuscle = (muscle: MuscleId): MapArea =>
  MAP_AREAS.find((area) => AREA_MUSCLES[area].includes(muscle)) ?? 'core';

/** An area's heat is its hardest-worked muscle, so one trained muscle lights the area. */
export const areaHeat = (heat: Partial<Record<MuscleId, HeatLevel>>, area: MapArea): HeatLevel =>
  Math.max(0, ...AREA_MUSCLES[area].map((muscle) => heat[muscle] ?? 0)) as HeatLevel;

/** True when nothing was trained yet: the map shows its first-run hint instead of a legend. */
export const isHeatEmpty = (heat: Partial<Record<MuscleId, HeatLevel>>): boolean =>
  Object.values(heat).every((level) => (level ?? 0) === 0);

const DEFAULT_SWAPS = 3;

/**
 * Moves that work the same area with kit the gym has, for an exercise the gym can't do.
 * Common moves that share a main muscle come first; the exercise itself never appears.
 */
export const swapsFor = <T extends LibraryExercise>(
  exercise: LibraryExercise,
  library: readonly T[],
  gymKit: readonly KitItem[] | null,
  limit = DEFAULT_SWAPS,
): T[] => {
  const main = exercise.primaryMuscles[0];
  if (main === undefined) return [];
  const area = areaOfMuscle(main);
  const byId = new Map(library.map((item) => [item.id, item]));
  const candidates = COMMON_EXERCISES.filter((entry) => entry.area === area)
    .map((entry) => byId.get(entry.id))
    .filter((item): item is T => item !== undefined && item.id !== exercise.id)
    .filter((item) => hasGymKitFor(item, gymKit));
  const sharesMain = (item: T) =>
    item.primaryMuscles.some((m) => exercise.primaryMuscles.includes(m));
  return [
    ...candidates.filter(sharesMain),
    ...candidates.filter((item) => !sharesMain(item)),
  ].slice(0, limit);
};

/** True when the move works any of `muscles`, as a main or a helper muscle. */
const loadsAny = (exercise: LibraryExercise, muscles: readonly MuscleId[]): boolean =>
  [...exercise.primaryMuscles, ...exercise.secondaryMuscles].some((m) => muscles.includes(m));

/** The areas a move works, main muscles first: the choices for "Where does it hurt?". */
export const areasWorkedBy = (
  exercise: Pick<LibraryExercise, 'primaryMuscles' | 'secondaryMuscles'>,
): MapArea[] => [
  ...new Set(
    [...exercise.primaryMuscles, ...exercise.secondaryMuscles].map((muscle) =>
      areaOfMuscle(muscle),
    ),
  ),
];

/**
 * Swaps for a move that hurts: like `swapsFor`, but never a move that works a sore muscle, even
 * as a helper (safety guardrail in code). Empty means nothing is safe today: skip it and rest.
 */
export const painFreeSwapsFor = <T extends LibraryExercise>(
  exercise: LibraryExercise,
  library: readonly T[],
  gymKit: readonly KitItem[] | null,
  soreMuscles: readonly MuscleId[],
  limit = DEFAULT_SWAPS,
): T[] =>
  swapsFor(
    exercise,
    library.filter((item) => !loadsAny(item, soreMuscles)),
    gymKit,
    limit,
  );

/** The area worked least this week (first in map order on a tie): the one to train next. */
export const freshestArea = (heat: Partial<Record<MuscleId, HeatLevel>>): MapArea =>
  MAP_AREAS.reduce((best, area) => (areaHeat(heat, area) < areaHeat(heat, best) ? area : best));

/**
 * The area to suggest as "fresh", or null when nothing was trained yet: with no training every
 * area is equally rested, so naming one ("your chest rested the most") would be made up.
 */
export const freshAreaToSuggest = (heat: Partial<Record<MuscleId, HeatLevel>>): MapArea | null =>
  isHeatEmpty(heat) ? null : freshestArea(heat);

/** The kinds of exercise that loosen rather than load: the Stretch side of a muscle's moves. */
export const STRETCH_CATEGORIES: readonly ExerciseCategory[] = ['stretching', 'mobility', 'yoga'];

export const isStretch = (exercise: Pick<LibraryExercise, 'category'>): boolean =>
  STRETCH_CATEGORIES.includes(exercise.category);

/** Stretches and mobility moves that reach an area's muscles, those that target it first. */
export const stretchesFor = <T extends LibraryExercise>(
  library: readonly T[],
  area: MapArea,
): T[] => {
  const muscles = AREA_MUSCLES[area];
  const targets = (exercise: T) => exercise.primaryMuscles.some((m) => muscles.includes(m));
  const reaches = (exercise: T) => exercise.secondaryMuscles.some((m) => muscles.includes(m));
  const stretches = library.filter(isStretch);
  return [
    ...stretches.filter(targets),
    ...stretches.filter((exercise) => !targets(exercise) && reaches(exercise)),
  ];
};
