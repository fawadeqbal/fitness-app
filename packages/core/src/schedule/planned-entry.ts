import type { LibraryExercise } from '../library/exercises';
import { estimateMinutes } from '../onboarding/plan-generator';
import type { LocalizedText, PlannedExercise, SetKind, WorkoutPlan } from '../workout/types';

/** Things people plan besides strength work. `other` takes a name ("Football with friends"). */
export const ACTIVITY_TYPES = [
  'walk',
  'run',
  'cycle',
  'swim',
  'yoga',
  'stretch',
  'hike',
  'sport',
  'dance',
  'other',
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** One move in a workout the person built or edited. Metric; the catalogue supplies the rest. */
export interface PlannedMove {
  readonly exerciseId: string;
  readonly kind: SetKind;
  readonly sets: number;
  /** Reps, or seconds for a timed set. */
  readonly target: number;
  /** null for bodyweight moves. */
  readonly targetWeightKg: number | null;
  readonly restSec: number;
}

interface EntryBase {
  /** Client UUID (offline sync). */
  readonly id: string;
  /** YYYY-MM-DD, local. */
  readonly day: string;
  /** The person's own name for it, or null for the default ("My workout", "Walk"). */
  readonly name: string | null;
  /** Epoch ms: entries on a day are listed in the order they were added. */
  readonly addedAt: number;
}

/** A workout the person built, or a generated one they edited or moved (a copy). */
export interface PlannedWorkout extends EntryBase {
  readonly kind: 'workout';
  readonly moves: readonly PlannedMove[];
}

/** Anything else: a walk, a run, a football match. Done when the person ticks it off. */
export interface PlannedActivity extends EntryBase {
  readonly kind: 'activity';
  readonly activity: ActivityType;
  readonly durationMin: number;
  /** Epoch ms, or null while it is still to do. */
  readonly doneAt: number | null;
}

/** One thing on the weekly calendar that the person added (the generated plan is separate). */
export type PlannedEntry = PlannedWorkout | PlannedActivity;

export const MOVE_LIMITS = {
  sets: { min: 1, max: 10 },
  reps: { min: 1, max: 100 },
  seconds: { min: 5, max: 600 },
  weightKg: { min: 0, max: 500 },
  /** A workout holds at most this many moves (and the database agrees). */
  moves: 20,
} as const;
export const ACTIVITY_MINUTES = { min: 5, max: 600, step: 5, default: 30 } as const;
const DEFAULT_SETS = 3;
const DEFAULT_REPS = 10;
const DEFAULT_HOLD_SEC = 30;
const DEFAULT_REST_SEC = 60;

export const CUSTOM_PLAN_PREFIX = 'custom-';
export const customPlanId = (entryId: string): string => `${CUSTOM_PLAN_PREFIX}${entryId}`;

/** The entry a custom plan id points at, or null for any other plan id. */
export const entryIdOfCustomPlan = (planId: string): string | null =>
  planId.startsWith(CUSTOM_PLAN_PREFIX) ? planId.slice(CUSTOM_PLAN_PREFIX.length) || null : null;

const clamp = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(max, Math.max(min, value));

/** A sensible first prescription for a move added by hand: 3 x 10 (or 3 x 30 s), bodyweight. */
export const defaultMove = (exerciseId: string, kind: SetKind): PlannedMove => ({
  exerciseId,
  kind,
  sets: DEFAULT_SETS,
  target: kind === 'timed' ? DEFAULT_HOLD_SEC : DEFAULT_REPS,
  targetWeightKg: null,
  restSec: DEFAULT_REST_SEC,
});

/** A generated or quick plan as editable moves (edit, move, or "add to my week"). */
export const movesFromPlan = (plan: WorkoutPlan): PlannedMove[] =>
  plan.items.map((item) => ({
    exerciseId: item.exercise.id,
    kind: item.kind,
    sets: item.sets,
    target: item.target,
    targetWeightKg: item.targetWeightKg,
    restSec: item.restSec,
  }));

/** Adds a move at the end. A move already in the workout, or a full workout, is left as is. */
export const addMove = (workout: PlannedWorkout, move: PlannedMove): PlannedWorkout =>
  workout.moves.length >= MOVE_LIMITS.moves ||
  workout.moves.some((existing) => existing.exerciseId === move.exerciseId)
    ? workout
    : { ...workout, moves: [...workout.moves, move] };

export const removeMove = (workout: PlannedWorkout, exerciseId: string): PlannedWorkout => ({
  ...workout,
  moves: workout.moves.filter((move) => move.exerciseId !== exerciseId),
});

export type MoveChange = Partial<Pick<PlannedMove, 'sets' | 'target' | 'targetWeightKg'>>;

/** Changes one move's dose, kept inside safe, sensible limits (error prevention). */
export const updateMove = (
  workout: PlannedWorkout,
  exerciseId: string,
  change: MoveChange,
): PlannedWorkout => ({
  ...workout,
  moves: workout.moves.map((move) => {
    if (move.exerciseId !== exerciseId) return move;
    const next = { ...move, ...change };
    const weight = next.targetWeightKg;
    return {
      ...next,
      sets: clamp(next.sets, MOVE_LIMITS.sets),
      target: clamp(next.target, next.kind === 'timed' ? MOVE_LIMITS.seconds : MOVE_LIMITS.reps),
      // Zero kg means bodyweight.
      targetWeightKg: weight === null || weight <= 0 ? null : clamp(weight, MOVE_LIMITS.weightKg),
    };
  }),
});

export const clampActivityMinutes = (minutes: number): number => clamp(minutes, ACTIVITY_MINUTES);

const DEFAULT_WORKOUT_NAME: LocalizedText = { en: 'My workout', ur: 'میری ورزش' };

/**
 * A planned workout as a playable plan. Moves whose exercise left the catalogue are skipped;
 * null when nothing is left to play.
 */
export const customWorkoutPlan = (
  workout: PlannedWorkout,
  catalogue: readonly LibraryExercise[],
  programWeek = 1,
): WorkoutPlan | null => {
  const items: PlannedExercise[] = workout.moves.flatMap((move) => {
    const exercise = catalogue.find((entry) => entry.id === move.exerciseId);
    return exercise ? [{ ...move, exercise }] : [];
  });
  if (items.length === 0) return null;
  return {
    id: customPlanId(workout.id),
    name: workout.name ? { en: workout.name, ur: workout.name } : DEFAULT_WORKOUT_NAME,
    programWeek,
    programDay: 1,
    estimatedMinutes: estimateMinutes(items),
    items,
  };
};

/** The day's entries in the order they were added. */
export const entriesOn = (entries: readonly PlannedEntry[], day: string): PlannedEntry[] =>
  entries.filter((entry) => entry.day === day).sort((a, b) => a.addedAt - b.addedAt);
