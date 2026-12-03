import type { Equipment, LocalizedText, MuscleId, SetKind } from '../workout/types';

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

export const EQUIPMENT = [
  'none',
  'dumbbells',
  'gym',
  'bands',
] as const satisfies readonly Equipment[];
export const SET_KINDS = ['reps', 'timed'] as const satisfies readonly SetKind[];
export const EXERCISE_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type ExerciseLevel = (typeof EXERCISE_LEVELS)[number];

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
} as const;

/** A library entry as staff edit it: content in every language, plus publishing state. */
export interface ExerciseEntry {
  readonly id: string;
  readonly name: LocalizedText;
  readonly tip: LocalizedText;
  readonly primaryMuscles: readonly MuscleId[];
  readonly secondaryMuscles: readonly MuscleId[];
  readonly equipment: Equipment;
  readonly level: ExerciseLevel;
  readonly setKind: SetKind;
  readonly isPublished: boolean;
}

/** workouts = finished sessions, active_minutes = session time, sets = logged sets. */
export const CHALLENGE_METRICS = ['workouts', 'active_minutes', 'sets'] as const;
export type ChallengeMetric = (typeof CHALLENGE_METRICS)[number];

/** Calendar day, `YYYY-MM-DD` (challenges run on whole days, in UTC). */
export type IsoDay = string;

export interface Challenge {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly metric: ChallengeMetric;
  readonly target: number;
  readonly startsOn: IsoDay;
  readonly endsOn: IsoDay;
  readonly isPublished: boolean;
}

export type ChallengeStatus = 'draft' | 'scheduled' | 'live' | 'ended';
