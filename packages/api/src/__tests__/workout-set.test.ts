import type { LoggedSet } from '@fitness/core';

import { parseWorkoutSetRow, toWorkoutSetRow } from '../workout-set';

const set: LoggedSet = {
  id: '3f1c2b9e-6a7d-4f3e-9c1a-2b4d6e8f0a1b',
  sessionId: '7a2d4c6e-8f0a-4b1c-9d3e-5f7a9b1c3d5e',
  exerciseId: 'goblet-squat',
  setNumber: 2,
  kind: 'reps',
  value: 10,
  weightKg: 12.5,
  completedAt: Date.parse('2026-12-03T06:00:00.000Z'),
};

describe('workout set row', () => {
  it('round-trips domain -> row -> domain', () => {
    const row = toWorkoutSetRow(set);
    expect(row.completed_at).toBe('2026-12-03T06:00:00.000Z');
    expect(parseWorkoutSetRow(row)).toEqual(set);
  });

  it('rejects rows that are not ours (bad id, negative weight)', () => {
    expect(() => parseWorkoutSetRow({ ...toWorkoutSetRow(set), id: 'nope' })).toThrow();
    expect(() => parseWorkoutSetRow({ ...toWorkoutSetRow(set), weight_kg: -1 })).toThrow();
  });
});
