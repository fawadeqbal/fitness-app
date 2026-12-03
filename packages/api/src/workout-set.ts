import type { LoggedSet } from '@fitness/core';
import { z } from 'zod';

/**
 * `workout_sets` row as stored in Postgres (snake_case) and in the offline queue.
 * Weights are kg; times are ISO strings on the wire.
 */
export const workoutSetRowSchema = z.object({
  id: z.uuid(),
  session_id: z.uuid(),
  exercise_id: z.string().min(1),
  set_number: z.int().positive(),
  kind: z.enum(['reps', 'timed']),
  /** Reps, or seconds for a timed set. */
  value: z.int().nonnegative(),
  weight_kg: z.number().nonnegative().nullable(),
  completed_at: z.iso.datetime(),
});

export type WorkoutSetRow = z.infer<typeof workoutSetRowSchema>;

export const toWorkoutSetRow = (set: LoggedSet): WorkoutSetRow => ({
  id: set.id,
  session_id: set.sessionId,
  exercise_id: set.exerciseId,
  set_number: set.setNumber,
  kind: set.kind,
  value: set.value,
  weight_kg: set.weightKg,
  completed_at: new Date(set.completedAt).toISOString(),
});

/** Validates untrusted data (storage, network) and maps it to the domain type. */
export const parseWorkoutSetRow = (input: unknown): LoggedSet => {
  const row = workoutSetRowSchema.parse(input);
  return {
    id: row.id,
    sessionId: row.session_id,
    exerciseId: row.exercise_id,
    setNumber: row.set_number,
    kind: row.kind,
    value: row.value,
    weightKg: row.weight_kg,
    completedAt: Date.parse(row.completed_at),
  };
};
