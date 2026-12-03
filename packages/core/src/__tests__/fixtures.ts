import type { Exercise, PlannedExercise, WorkoutPlan } from '../workout/types';

export const exercise = (id: string): Exercise => ({
  id,
  name: { en: id, ur: id },
  tip: { en: '', ur: '' },
  primaryMuscles: ['quads'],
  secondaryMuscles: [],
  equipment: 'dumbbells',
});

export const planned = (id: string, overrides: Partial<PlannedExercise> = {}): PlannedExercise => ({
  exercise: exercise(id),
  kind: 'reps',
  sets: 2,
  target: 10,
  targetWeightKg: 12,
  restSec: 45,
  ...overrides,
});

export const plan = (items: PlannedExercise[]): WorkoutPlan => ({
  id: 'plan-1',
  name: { en: 'Full body', ur: 'Full body' },
  programWeek: 1,
  programDay: 1,
  estimatedMinutes: 20,
  items,
});
