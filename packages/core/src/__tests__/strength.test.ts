import {
  estimatedOneRepMaxKg,
  exerciseRecords,
  exerciseSessions,
  strengthMetric,
  strengthPoints,
} from '../progress/strength';
import { initialPlayerState, playerReducer } from '../workout/player-machine';
import { suggestOverload } from '../workout/overload';
import type { LoggedSet } from '../workout/types';
import { plan, planned } from './fixtures';

let nextId = 0;
const set = (overrides: Partial<LoggedSet>): LoggedSet => {
  nextId += 1;
  return {
    id: `set-${nextId}`,
    sessionId: 's1',
    exerciseId: 'squat',
    setNumber: 1,
    value: 10,
    kind: 'reps',
    weightKg: 20,
    completedAt: nextId,
    ...overrides,
  };
};

/** `count` identical sets in one session. */
const session = (
  sessionId: string,
  at: number,
  values: readonly number[],
  weightKg: number | null = 20,
  overrides: Partial<LoggedSet> = {},
) =>
  values.map((value, index) =>
    set({
      sessionId,
      value,
      weightKg,
      setNumber: index + 1,
      completedAt: at + index,
      ...overrides,
    }),
  );

describe('estimated one-rep max', () => {
  it('uses Epley and treats a single as its own max', () => {
    expect(estimatedOneRepMaxKg(100, 1)).toBe(100);
    expect(estimatedOneRepMaxKg(60, 10)).toBe(80);
  });

  it('gives nothing for bodyweight, zero reps or very high reps', () => {
    expect(estimatedOneRepMaxKg(null, 5)).toBeNull();
    expect(estimatedOneRepMaxKg(0, 5)).toBeNull();
    expect(estimatedOneRepMaxKg(50, 0)).toBeNull();
    expect(estimatedOneRepMaxKg(50, 13)).toBeNull();
  });
});

describe('exercise sessions and records', () => {
  const sets = [
    ...session('a', 100, [10, 10], 20),
    ...session('b', 200, [8, 6], 25),
    ...session('c', 300, [12, 12], 20),
    set({ exerciseId: 'press', sessionId: 'c', completedAt: 305 }),
  ];
  const sessions = exerciseSessions('squat', sets);

  it('groups one exercise by session, oldest first', () => {
    expect(sessions.map((s) => s.sessionId)).toEqual(['a', 'b', 'c']);
    expect(sessions[1]).toMatchObject({
      at: 200,
      best: { value: 8, weightKg: 25 },
      topWeightKg: 25,
      topValue: 8,
      volumeKg: 350,
    });
    expect(sessions[0]?.oneRepMaxKg).toBeCloseTo(26.67, 1);
  });

  it('finds each record and when it happened', () => {
    const records = exerciseRecords(sessions);
    expect(records.bestSet).toEqual({ value: { value: 8, weightKg: 25 }, at: 200 });
    expect(records.oneRepMaxKg?.at).toBe(200);
    expect(records.volumeKg).toEqual({ value: 480, at: 300 });
    expect(records.topValue).toEqual({ value: 12, at: 300 });
  });

  it('keeps the first of equal records and has none with no sessions', () => {
    const repeat = exerciseSessions('squat', [...session('x', 1, [5]), ...session('y', 2, [5])]);
    expect(exerciseRecords(repeat).bestSet?.at).toBe(1);
    expect(exerciseRecords([])).toEqual({
      bestSet: null,
      oneRepMaxKg: null,
      volumeKg: null,
      topValue: null,
    });
  });

  it('charts 1RM for loaded lifts, reps for bodyweight and seconds for holds', () => {
    expect(strengthMetric(sessions)).toBe('oneRepMax');
    expect(strengthPoints(sessions, 'oneRepMax')).toHaveLength(3);
    const pushUps = exerciseSessions('squat', session('p', 1, [12, 15], null));
    expect(strengthMetric(pushUps)).toBe('reps');
    expect(strengthPoints(pushUps, 'reps')).toEqual([{ at: 1, value: 15 }]);
    expect(strengthPoints(pushUps, 'oneRepMax')).toEqual([]);
    const plank = exerciseSessions('squat', session('h', 1, [30], null, { kind: 'timed' }));
    expect(strengthMetric(plank)).toBe('seconds');
  });
});

describe('progressive overload', () => {
  const item = planned('squat', { sets: 2, target: 10, targetWeightKg: 20 });

  it('suggests nothing for a first attempt', () => {
    expect(suggestOverload(item, [])).toBeNull();
    expect(
      suggestOverload(item, session('a', 1, [10, 10], 20, { exerciseId: 'press' })),
    ).toBeNull();
  });

  it('adds weight once every set hit the target', () => {
    expect(suggestOverload(item, session('a', 1, [10, 11], 20))).toEqual({
      action: 'addWeight',
      target: { value: 10, weightKg: 22.5 },
      last: { value: 10, weightKg: 20, sets: 2 },
    });
  });

  it('repeats the weight after a miss, or after too few sets', () => {
    expect(suggestOverload(item, session('a', 1, [10, 8], 20))).toMatchObject({
      action: 'repeat',
      target: { value: 10, weightKg: 20 },
    });
    expect(suggestOverload(item, session('a', 1, [12], 20))?.action).toBe('repeat');
  });

  it('judges only the sets at the top weight', () => {
    const sets = [
      ...session('a', 1, [10, 10], 20),
      set({ sessionId: 'a', value: 5, weightKg: 15 }),
    ];
    expect(suggestOverload(item, sets)?.action).toBe('addWeight');
  });

  it('deloads after two misses at the same weight', () => {
    const sets = [...session('a', 1, [9, 8], 40), ...session('b', 10, [9, 7], 40)];
    expect(suggestOverload(item, sets)).toMatchObject({
      action: 'deload',
      target: { value: 10, weightKg: 35 },
    });
    const small = [...session('a', 1, [9, 8], 5), ...session('b', 10, [9, 7], 5)];
    expect(suggestOverload(item, small)?.target.weightKg).toBe(2.5);
  });

  it('does not deload when the earlier miss was at another weight', () => {
    const sets = [...session('a', 1, [9, 8], 37.5), ...session('b', 10, [9, 7], 40)];
    expect(suggestOverload(item, sets)?.action).toBe('repeat');
  });

  it('adds a rep for bodyweight moves and time for holds', () => {
    const pushUps = planned('squat', { target: 10, targetWeightKg: null });
    expect(suggestOverload(pushUps, session('a', 1, [12, 10], null))).toMatchObject({
      action: 'addReps',
      target: { value: 11, weightKg: null },
    });
    expect(suggestOverload(pushUps, session('a', 1, [12, 9], null))?.action).toBe('repeat');
    const plank = planned('squat', { kind: 'timed', target: 30, targetWeightKg: null });
    const holds = session('a', 1, [35, 30], null, { kind: 'timed' });
    expect(suggestOverload(plank, holds)).toMatchObject({
      action: 'addTime',
      target: { value: 35, weightKg: null },
    });
    expect(
      suggestOverload(plank, session('a', 1, [20, 30], null, { kind: 'timed' })),
    ).toMatchObject({ action: 'repeat', target: { value: 30 } });
  });
});

describe('player SET_DRAFT', () => {
  const loaded = plan([planned('squat', { targetWeightKg: 20 })]);
  const bodyweight = plan([planned('push', { targetWeightKg: null })]);
  const start = (p: typeof loaded) =>
    playerReducer(p, initialPlayerState, { type: 'START', sessionId: 's', now: 0 });

  it('puts a suggestion on the steppers', () => {
    const next = playerReducer(loaded, start(loaded), {
      type: 'SET_DRAFT',
      draft: { value: 8, weightKg: 22.5 },
    });
    expect(next.status === 'working' && next.draft).toEqual({ value: 8, weightKg: 22.5 });
  });

  it('keeps bodyweight moves bodyweight and clamps negatives', () => {
    const next = playerReducer(bodyweight, start(bodyweight), {
      type: 'SET_DRAFT',
      draft: { value: -1, weightKg: 5 },
    });
    expect(next.status === 'working' && next.draft).toEqual({ value: 0, weightKg: null });
    const ready = playerReducer(loaded, initialPlayerState, {
      type: 'SET_DRAFT',
      draft: { value: 1, weightKg: 1 },
    });
    expect(ready).toBe(initialPlayerState);
  });
});
