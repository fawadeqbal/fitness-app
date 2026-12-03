import { daysMeetingGoal, MS_PER_DAY, totalsByDay } from '../progress/daily';
import { estimateTotalXp, levelForXp } from '../progress/levels';
import { heatLevel, muscleHeat, muscleSetCounts } from '../progress/muscle-load';
import { bestSets, sessionRecords } from '../progress/records';
import { latestWeightKg, pointsSince, trendChangeKg, weightTrend } from '../progress/weight';
import type { LoggedSet } from '../workout/types';

describe('weight trend', () => {
  const entries = [
    { id: 'b', measuredAt: 2, weightKg: 79 },
    { id: 'a', measuredAt: 1, weightKg: 80 },
    { id: 'c', measuredAt: 3, weightKg: 81 },
  ];

  it('smooths readings in time order', () => {
    expect(weightTrend(entries).map((p) => p.trendKg)).toEqual([80, 79.9, 80]);
    expect(weightTrend(entries, 1).map((p) => p.trendKg)).toEqual([80, 79, 81]);
  });

  it('reports change across a window, and nothing with fewer than two points', () => {
    const points = weightTrend(entries, 1);
    expect(trendChangeKg(points)).toBe(1);
    expect(trendChangeKg(pointsSince(points, 3))).toBeNull();
    expect(trendChangeKg([])).toBeNull();
  });

  it('finds the latest weigh-in', () => {
    expect(latestWeightKg(entries)).toBe(81);
    expect(latestWeightKg([])).toBeNull();
  });
});

describe('daily totals', () => {
  it('sums values into each day', () => {
    const totals = totalsByDay(
      [
        { at: 10, value: 250 },
        { at: MS_PER_DAY + 5, value: 500 },
        { at: MS_PER_DAY + 6, value: 250 },
        { at: 3 * MS_PER_DAY, value: 999 },
      ],
      [0, MS_PER_DAY],
    );
    expect(totals).toEqual([
      { dayStart: 0, total: 250 },
      { dayStart: MS_PER_DAY, total: 750 },
    ]);
    expect(daysMeetingGoal(totals, 500)).toBe(1);
  });
});

const set = (overrides: Partial<LoggedSet>): LoggedSet => ({
  id: 'id',
  sessionId: 's',
  exerciseId: 'squat',
  setNumber: 1,
  value: 10,
  kind: 'reps',
  weightKg: null,
  completedAt: 0,
  ...overrides,
});

describe('muscle heat', () => {
  const lookup = (id: string) =>
    id === 'squat'
      ? { primaryMuscles: ['quads'] as const, secondaryMuscles: ['glutes'] as const }
      : undefined;

  it('maps weighted set counts to levels', () => {
    expect([0, 1, 3, 6, 10].map(heatLevel)).toEqual([0, 1, 2, 3, 4]);
  });

  it('counts primary muscles fully and helpers by half, ignoring unknown moves', () => {
    const sets = [set({}), set({}), set({}), set({ exerciseId: 'mystery' })];
    expect(muscleSetCounts(sets, lookup)).toEqual({ quads: 3, glutes: 1.5 });
    expect(muscleHeat(sets, lookup)).toEqual({ quads: 2, glutes: 1 });
  });
});

describe('personal bests', () => {
  it('keeps the heaviest set, then the most reps, newest record first', () => {
    const best = bestSets([
      set({ id: '1', weightKg: 10, value: 12, completedAt: 1 }),
      set({ id: '2', weightKg: 12, value: 8, completedAt: 2 }),
      set({ id: '3', weightKg: 12, value: 10, completedAt: 3 }),
      set({ id: '4', weightKg: 12, value: 10, completedAt: 4 }),
      set({ id: '5', exerciseId: 'plank', kind: 'timed', value: 30, completedAt: 5 }),
      set({ id: '6', exerciseId: 'plank', kind: 'timed', value: 45, completedAt: 6 }),
    ]);
    expect(best).toEqual([
      { exerciseId: 'plank', kind: 'timed', value: 45, weightKg: null, achievedAt: 6 },
      { exerciseId: 'squat', kind: 'reps', value: 10, weightKg: 12, achievedAt: 3 },
    ]);
  });

  it('flags a session record only when an earlier best was beaten', () => {
    const earlier = [set({ id: 'e1', weightKg: 10, value: 10, completedAt: 1 })];
    const session = [
      set({ id: 's1', weightKg: 12, value: 8, completedAt: 5 }),
      set({ id: 's2', exerciseId: 'plank', kind: 'timed', value: 30, completedAt: 6 }),
    ];
    expect(sessionRecords(session, earlier).map((r) => r.exerciseId)).toEqual(['squat']);
    expect(sessionRecords([set({ id: 's3', weightKg: 10, value: 9 })], earlier)).toEqual([]);
  });
});

describe('levels', () => {
  it('needs 250 more XP for each level', () => {
    expect(levelForXp(0)).toEqual({ level: 1, xpIntoLevel: 0, xpForNextLevel: 250 });
    expect(levelForXp(249).level).toBe(1);
    expect(levelForXp(250)).toEqual({ level: 2, xpIntoLevel: 0, xpForNextLevel: 500 });
    expect(levelForXp(800)).toEqual({ level: 3, xpIntoLevel: 50, xpForNextLevel: 750 });
  });

  it('estimates XP from workouts, meal days and water goals', () => {
    expect(estimateTotalXp({ sessionSetCounts: [10, 0], daysWithMeals: 2, waterGoalDays: 1 })).toBe(
      130,
    );
  });
});
