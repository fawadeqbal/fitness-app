export type Locale = 'en' | 'ur';

/** Content text that comes from the catalogue (DB) in every supported language. */
export type LocalizedText = Readonly<Record<Locale, string>>;

export type MuscleId =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'lats'
  | 'traps'
  | 'lowerBack'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export type Equipment = 'none' | 'dumbbells' | 'gym' | 'bands';

export interface Exercise {
  readonly id: string;
  readonly name: LocalizedText;
  readonly tip: LocalizedText;
  readonly primaryMuscles: readonly MuscleId[];
  readonly secondaryMuscles: readonly MuscleId[];
  readonly equipment: Equipment;
}

/** `reps` sets count repetitions; `timed` sets (plank) count seconds. */
export type SetKind = 'reps' | 'timed';

export interface PlannedExercise {
  readonly exercise: Exercise;
  readonly kind: SetKind;
  readonly sets: number;
  /** Reps, or seconds for a timed set. */
  readonly target: number;
  /** null for bodyweight moves. */
  readonly targetWeightKg: number | null;
  readonly restSec: number;
}

export interface WorkoutPlan {
  readonly id: string;
  readonly name: LocalizedText;
  readonly programWeek: number;
  readonly programDay: number;
  readonly estimatedMinutes: number;
  readonly items: readonly PlannedExercise[];
}

/** One completed set. `id` is a client UUID so offline sync is idempotent. */
export interface LoggedSet {
  readonly id: string;
  readonly sessionId: string;
  readonly exerciseId: string;
  readonly setNumber: number;
  /** Reps, or seconds for a timed set. */
  readonly value: number;
  readonly kind: SetKind;
  readonly weightKg: number | null;
  /** Epoch ms. */
  readonly completedAt: number;
}
