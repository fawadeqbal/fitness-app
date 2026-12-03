import type { Database } from '../database.types';
import type { WorkoutSessionRow } from '../workout-session';
import type { WorkoutSetRow } from '../workout-set';

type SetInsert = Database['public']['Tables']['workout_sets']['Insert'];
type SessionInsert = Database['public']['Tables']['workout_sessions']['Insert'];

// Compile-time check: the rows the app syncs are valid inserts for the generated table types.
const setRow: WorkoutSetRow = {
  id: '3f1c2b9e-6a7d-4f3e-9c1a-2b4d6e8f0a1b',
  session_id: '7a2d4c6e-8f0a-4b1c-9d3e-5f7a9b1c3d5e',
  exercise_id: 'goblet-squat',
  set_number: 1,
  kind: 'reps',
  value: 10,
  weight_kg: 12.5,
  completed_at: '2026-12-03T06:00:00.000Z',
};
const sessionRow: WorkoutSessionRow = {
  id: '7a2d4c6e-8f0a-4b1c-9d3e-5f7a9b1c3d5e',
  plan_id: 'beginner-full-body-w2d3',
  started_at: '2026-12-03T06:00:00.000Z',
  finished_at: null,
};

it('sync rows are assignable to the database insert types', () => {
  const asSetInsert: SetInsert = setRow;
  const asSessionInsert: SessionInsert = sessionRow;
  expect(asSetInsert.id).toBe(setRow.id);
  expect(asSessionInsert.id).toBe(sessionRow.id);
});
