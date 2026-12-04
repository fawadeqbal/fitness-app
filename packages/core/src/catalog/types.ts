import type { ExerciseLevel, ExerciseMistake } from '../library/exercises';
import type {
  ExerciseCategory,
  KitItem,
  MovementPattern,
  ExercisePlace,
} from '../library/taxonomy';
import type { ChallengeMetric } from '../motivation/challenges';
import type { Equipment, Locale, LocalizedText, MuscleId, SetKind } from '../workout/types';

export const MUSCLE_IDS = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'lats',
  'traps',
  'lowerBack',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
] as const satisfies readonly MuscleId[];

export const EQUIPMENT_IDS = [
  'none',
  'dumbbells',
  'gym',
  'bands',
] as const satisfies readonly Equipment[];
export const SET_KINDS = ['reps', 'timed'] as const satisfies readonly SetKind[];
export const EXERCISE_LEVEL_IDS = [
  'beginner',
  'intermediate',
  'advanced',
] as const satisfies readonly ExerciseLevel[];

/** Limits shared by forms, schemas and the database checks (supabase/migrations). */
export const CATALOG_LIMITS = {
  slugMaxLength: 120,
  nameMaxLength: 120,
  tipMaxLength: 500,
  primaryMusclesMax: 4,
  secondaryMusclesMax: 6,
  challengeTitleMaxLength: 80,
  challengeDescriptionMaxLength: 500,
  challengeTargetMax: 100_000,
  stepsMax: 10,
  stepMaxLength: 300,
  mistakesMax: 6,
  mistakeMaxLength: 300,
  kitMax: 6,
} as const;

/** One list of lines per language (steps). Lists may differ in length while a translation is in progress. */
export type LocalizedList = Readonly<Record<Locale, readonly string[]>>;

/** A library entry as staff edit it: content in every language, plus publishing state. */
export interface ExerciseEntry {
  readonly id: string;
  readonly name: LocalizedText;
  readonly tip: LocalizedText;
  readonly primaryMuscles: readonly MuscleId[];
  readonly secondaryMuscles: readonly MuscleId[];
  readonly category: ExerciseCategory;
  readonly pattern: MovementPattern;
  /** Detailed kit; the coarse `equipment` class is derived from it (`equipmentClassOf`). */
  readonly kit: readonly KitItem[];
  readonly places: readonly ExercisePlace[];
  readonly level: ExerciseLevel;
  readonly setKind: SetKind;
  readonly steps: LocalizedList;
  readonly mistakes: readonly ExerciseMistake[];
  readonly family: string | null;
  /** Motion id for the 3D body; `null` means the exercise id. */
  readonly motionId: string | null;
  readonly isPublished: boolean;
}

export const CHALLENGE_METRIC_IDS = [
  'workouts',
  'active_minutes',
  'sets',
] as const satisfies readonly ChallengeMetric[];

/** Calendar day, `YYYY-MM-DD` (challenges run on whole days, in UTC). */
export type IsoDay = string;

/** A challenge as staff edit it (whole UTC days, publishing state). The app uses `Challenge`. */
export interface ChallengeEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly metric: ChallengeMetric;
  readonly target: number;
  readonly startsOn: IsoDay;
  readonly endsOn: IsoDay;
  readonly isPublished: boolean;
}

export type ChallengeEntryStatus = 'draft' | 'scheduled' | 'live' | 'ended';
