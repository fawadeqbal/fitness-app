import {
  ACTIVITY_MINUTES,
  ACTIVITY_TYPES,
  MOVE_LIMITS,
  type PlannedEntry,
  type PlannedMove,
} from '@fitness/core';
import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const MAX_NAME = 60;
const MAX_REST_SEC = 600;

const moveSchema = z.object({
  exercise_id: z.string().min(1),
  kind: z.enum(['reps', 'timed']),
  sets: z.int().min(MOVE_LIMITS.sets.min).max(MOVE_LIMITS.sets.max),
  target: z.int().min(1).max(MOVE_LIMITS.seconds.max),
  target_weight_kg: z.number().positive().max(MOVE_LIMITS.weightKg.max).nullable(),
  rest_sec: z.int().min(0).max(MAX_REST_SEC),
});

/**
 * `planned_entries` row: one thing the person put on their weekly calendar. Workouts carry their
 * moves (jsonb); activities carry the type, minutes and when they were ticked off.
 */
export const plannedEntryRowSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.uuid(),
    day: isoDate,
    kind: z.literal('workout'),
    name: z.string().min(1).max(MAX_NAME).nullable(),
    added_at: z.iso.datetime(),
    moves: z.array(moveSchema).max(MOVE_LIMITS.moves),
    activity: z.null(),
    duration_min: z.null(),
    done_at: z.null(),
  }),
  z.object({
    id: z.uuid(),
    day: isoDate,
    kind: z.literal('activity'),
    name: z.string().min(1).max(MAX_NAME).nullable(),
    added_at: z.iso.datetime(),
    moves: z.array(moveSchema).max(0),
    activity: z.enum(ACTIVITY_TYPES),
    duration_min: z.int().min(ACTIVITY_MINUTES.min).max(ACTIVITY_MINUTES.max),
    done_at: z.iso.datetime().nullable(),
  }),
]);
export type PlannedEntryRow = z.infer<typeof plannedEntryRowSchema>;
type MoveRow = z.infer<typeof moveSchema>;

const toMoveRow = (move: PlannedMove): MoveRow => ({
  exercise_id: move.exerciseId,
  kind: move.kind,
  sets: move.sets,
  target: move.target,
  target_weight_kg: move.targetWeightKg,
  rest_sec: move.restSec,
});

const fromMoveRow = (row: MoveRow): PlannedMove => ({
  exerciseId: row.exercise_id,
  kind: row.kind,
  sets: row.sets,
  target: row.target,
  targetWeightKg: row.target_weight_kg,
  restSec: row.rest_sec,
});

const iso = (ms: number) => new Date(ms).toISOString();

export const toPlannedEntryRow = (entry: PlannedEntry): PlannedEntryRow => {
  const base = { id: entry.id, day: entry.day, name: entry.name, added_at: iso(entry.addedAt) };
  return entry.kind === 'workout'
    ? {
        ...base,
        kind: 'workout',
        moves: entry.moves.map(toMoveRow),
        activity: null,
        duration_min: null,
        done_at: null,
      }
    : {
        ...base,
        kind: 'activity',
        moves: [],
        activity: entry.activity,
        duration_min: entry.durationMin,
        done_at: entry.doneAt === null ? null : iso(entry.doneAt),
      };
};

export const parsePlannedEntryRow = (input: unknown): PlannedEntry => {
  const row = plannedEntryRowSchema.parse(input);
  const base = { id: row.id, day: row.day, name: row.name, addedAt: Date.parse(row.added_at) };
  return row.kind === 'workout'
    ? { ...base, kind: 'workout', moves: row.moves.map(fromMoveRow) }
    : {
        ...base,
        kind: 'activity',
        activity: row.activity,
        durationMin: row.duration_min,
        doneAt: row.done_at === null ? null : Date.parse(row.done_at),
      };
};
