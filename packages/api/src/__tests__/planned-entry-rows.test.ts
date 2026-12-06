import type { PlannedActivity, PlannedWorkout } from '@fitness/core';

import { parsePlannedEntryRow, toPlannedEntryRow } from '../planned-entry';

const workout: PlannedWorkout = {
  id: '90000000-0000-4000-8000-000000000001',
  day: '2026-12-08',
  kind: 'workout',
  name: 'Leg day',
  addedAt: Date.parse('2026-12-06T08:00:00.000Z'),
  moves: [
    {
      exerciseId: 'goblet-squat',
      kind: 'reps',
      sets: 3,
      target: 10,
      targetWeightKg: 12.5,
      restSec: 60,
    },
    { exerciseId: 'plank', kind: 'timed', sets: 2, target: 30, targetWeightKg: null, restSec: 30 },
  ],
};

const activity: PlannedActivity = {
  id: '90000000-0000-4000-8000-000000000002',
  day: '2026-12-09',
  kind: 'activity',
  name: null,
  addedAt: Date.parse('2026-12-06T08:01:00.000Z'),
  activity: 'run',
  durationMin: 30,
  doneAt: Date.parse('2026-12-09T07:00:00.000Z'),
};

describe('planned entry rows', () => {
  it('round-trips a workout and an activity', () => {
    expect(parsePlannedEntryRow(toPlannedEntryRow(workout))).toEqual(workout);
    expect(parsePlannedEntryRow(toPlannedEntryRow(activity))).toEqual(activity);
    const notDone = { ...activity, doneAt: null };
    expect(parsePlannedEntryRow(toPlannedEntryRow(notDone))).toEqual(notDone);
  });

  it('rejects unknown activities, silly doses and too many moves', () => {
    const activityRow = toPlannedEntryRow(activity);
    expect(() => parsePlannedEntryRow({ ...activityRow, activity: 'teleport' })).toThrow();
    expect(() => parsePlannedEntryRow({ ...activityRow, duration_min: 0 })).toThrow();
    const workoutRow = toPlannedEntryRow(workout);
    const [move] = workoutRow.moves;
    expect(() => parsePlannedEntryRow({ ...workoutRow, moves: [{ ...move, sets: 50 }] })).toThrow();
    const many = Array.from({ length: 21 }, (_, index) => ({ ...move, exercise_id: `m${index}` }));
    expect(() => parsePlannedEntryRow({ ...workoutRow, moves: many })).toThrow();
  });

  it('rejects a workout that claims to be an activity', () => {
    expect(() =>
      parsePlannedEntryRow({ ...toPlannedEntryRow(workout), activity: 'walk' }),
    ).toThrow();
  });
});
