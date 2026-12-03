import { z } from 'zod';

/** `workout_sessions` row. `plan_id` names the planned workout this session followed. */
export const workoutSessionRowSchema = z.object({
  id: z.uuid(),
  plan_id: z.string().min(1),
  started_at: z.iso.datetime(),
  finished_at: z.iso.datetime().nullable(),
});

export type WorkoutSessionRow = z.infer<typeof workoutSessionRowSchema>;

export interface WorkoutSession {
  readonly id: string;
  readonly planId: string;
  /** Epoch ms. */
  readonly startedAt: number;
  readonly finishedAt: number | null;
}

export const toWorkoutSessionRow = (session: WorkoutSession): WorkoutSessionRow => ({
  id: session.id,
  plan_id: session.planId,
  started_at: new Date(session.startedAt).toISOString(),
  finished_at: session.finishedAt === null ? null : new Date(session.finishedAt).toISOString(),
});

export const parseWorkoutSessionRow = (input: unknown): WorkoutSession => {
  const row = workoutSessionRowSchema.parse(input);
  return {
    id: row.id,
    planId: row.plan_id,
    startedAt: Date.parse(row.started_at),
    finishedAt: row.finished_at === null ? null : Date.parse(row.finished_at),
  };
};
