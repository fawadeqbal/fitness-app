import type { Equipment } from '../workout/types';

/**
 * How the exercise library is organised. Every exercise has one category and one movement
 * pattern, the kit it needs, the places it suits and a level. The same ids are the values of the
 * `exercises` table's check constraints (supabase/migrations), so keep the lists in step.
 */
export const EXERCISE_CATEGORIES = [
  'strength',
  'cardio',
  'hiit',
  'plyometric',
  'mobility',
  'stretching',
  'yoga',
  'pilates',
  'balance',
] as const;
export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export const MOVEMENT_PATTERNS = [
  'squat',
  'hinge',
  'lunge',
  'pushHorizontal',
  'pushVertical',
  'pullHorizontal',
  'pullVertical',
  'arms',
  'legsIsolation',
  'core',
  'rotation',
  'carry',
  'locomotion',
  'jump',
  'fullBody',
  'stretch',
  'flow',
  'balance',
] as const;
export type MovementPattern = (typeof MOVEMENT_PATTERNS)[number];

export const KIT_ITEMS = [
  'dumbbell',
  'kettlebell',
  'barbell',
  'rack',
  'bench',
  'smithMachine',
  'cable',
  'machine',
  'band',
  'pullUpBar',
  'dipBars',
  'box',
  'mat',
  'jumpRope',
  'medicineBall',
  'battleRope',
  'treadmill',
  'bike',
  'elliptical',
  'rower',
  'foamRoller',
  'suspension',
] as const;
export type KitItem = (typeof KIT_ITEMS)[number];

export const EXERCISE_PLACES = ['home', 'gym', 'outdoor'] as const;
export type ExercisePlace = (typeof EXERCISE_PLACES)[number];

/** Kit you only find in a gym. Everything else is small and cheap enough for home. */
export const GYM_ONLY_KIT: ReadonlySet<KitItem> = new Set<KitItem>([
  'barbell',
  'rack',
  'smithMachine',
  'cable',
  'machine',
  'dipBars',
  'medicineBall',
  'battleRope',
  'treadmill',
  'bike',
  'elliptical',
  'rower',
]);

const FREE_WEIGHTS: ReadonlySet<KitItem> = new Set<KitItem>(['dumbbell', 'kettlebell']);

/**
 * The coarse kit class the plan generator and the workout player use (and the `equipment`
 * column stores). Worked out from the detailed kit so the two can never disagree.
 */
export const equipmentClassOf = (kit: readonly KitItem[]): Equipment => {
  if (kit.some((item) => GYM_ONLY_KIT.has(item))) return 'gym';
  if (kit.some((item) => FREE_WEIGHTS.has(item))) return 'dumbbells';
  if (kit.includes('band')) return 'bands';
  return 'none';
};

/** Where a move can be done with this kit: gym kit means the gym; anything else suits both. */
export const placesForKit = (kit: readonly KitItem[]): ExercisePlace[] =>
  kit.some((item) => GYM_ONLY_KIT.has(item)) ? ['gym'] : ['home', 'gym'];
