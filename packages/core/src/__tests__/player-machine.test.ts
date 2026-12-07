import {
  currentExerciseLogged,
  currentItem,
  cursorAt,
  finishedItem,
  hasNextExercise,
  initialPlayerState,
  isLastSet,
  loggedCount,
  playerReducer,
  restRemainingSec,
  skipExercise,
  toClock,
  totalSets,
  type PlayerEvent,
  type PlayerState,
} from '../workout/player-machine';
import { plan, planned } from './fixtures';

const workout = plan([
  planned('squat'),
  planned('plank', { kind: 'timed', sets: 1, target: 30, targetWeightKg: null }),
]);
const T0 = 1_000_000;

const run = (events: PlayerEvent[], from: PlayerState = initialPlayerState) =>
  events.reduce((state, event) => playerReducer(workout, state, event), from);

const start: PlayerEvent = { type: 'START', sessionId: 's1', now: T0 };
const log = (n: number): PlayerEvent => ({
  type: 'LOG_SET',
  setId: `set-${n}`,
  now: T0 + n * 60_000,
});

describe('playerReducer', () => {
  it('starts on the first set with the plan pre-filled', () => {
    const state = run([start]);
    expect(state).toMatchObject({
      status: 'working',
      cursor: { exerciseIndex: 0, setNumber: 1 },
      draft: { value: 10, weightKg: 12 },
    });
  });

  it('ignores everything but START when ready, and an empty plan cannot start', () => {
    expect(run([log(1)])).toBe(initialPlayerState);
    expect(playerReducer(plan([]), initialPlayerState, start)).toBe(initialPlayerState);
  });

  it('adjusts reps and weight without going below zero', () => {
    const state = run([
      start,
      { type: 'ADJUST_VALUE', delta: -20 },
      { type: 'ADJUST_WEIGHT', deltaKg: 2.5 },
    ]);
    expect(state).toMatchObject({ draft: { value: 0, weightKg: 14.5 } });
    expect(run([start, { type: 'ADJUST_WEIGHT', deltaKg: -50 }])).toMatchObject({
      draft: { weightKg: 0 },
    });
  });

  it('leaves bodyweight moves without a weight', () => {
    const atPlank = run([start, log(1), { type: 'SKIP_REST' }, log(2), { type: 'SKIP_REST' }]);
    expect(atPlank).toMatchObject({ draft: { value: 30, weightKg: null } });
    expect(playerReducer(workout, atPlank, { type: 'ADJUST_WEIGHT', deltaKg: 2 })).toBe(atPlank);
  });

  it('logs a set, then rests for the planned time', () => {
    const state = run([start, { type: 'ADJUST_VALUE', delta: 2 }, log(1)]);
    expect(state.status).toBe('resting');
    if (state.status !== 'resting') return;
    expect(state.logged[0]).toEqual({
      id: 'set-1',
      sessionId: 's1',
      exerciseId: 'squat',
      setNumber: 1,
      value: 12,
      kind: 'reps',
      weightKg: 12,
      completedAt: T0 + 60_000,
    });
    expect(state.cursor).toEqual({ exerciseIndex: 0, setNumber: 2 });
    expect(state.draft.value).toBe(12);
    expect(restRemainingSec(state, T0 + 60_000)).toBe(45);
  });

  it('returns to work when rest runs out, is skipped, and can be extended', () => {
    const resting = run([start, log(1)]);
    const restEnds = T0 + 60_000 + 45_000;
    expect(playerReducer(workout, resting, { type: 'TICK', now: restEnds - 1 })).toBe(resting);
    expect(playerReducer(workout, resting, { type: 'TICK', now: restEnds }).status).toBe('working');
    expect(playerReducer(workout, resting, { type: 'SKIP_REST' }).status).toBe('working');
    const extended = playerReducer(workout, resting, { type: 'EXTEND_REST', sec: 15 });
    expect(restRemainingSec(extended, T0 + 60_000)).toBe(60);
    expect(playerReducer(workout, resting, log(9))).toBe(resting);
  });

  it('finishes after the last set without resting', () => {
    const working = run([start, log(1), { type: 'SKIP_REST' }, log(2), { type: 'SKIP_REST' }]);
    expect(isLastSet(workout, working)).toBe(true);
    const done = playerReducer(workout, working, log(3));
    expect(done).toMatchObject({ status: 'finished', finishedAt: T0 + 180_000 });
    expect(loggedCount(done)).toBe(3);
    expect(playerReducer(workout, done, start)).toBe(done);
  });

  it('can end early from work or rest and keeps the sets', () => {
    expect(run([start, log(1), { type: 'END', now: T0 + 1 }])).toMatchObject({
      status: 'finished',
      logged: [{ id: 'set-1' }],
    });
    expect(run([start, { type: 'END', now: T0 + 1 }])).toMatchObject({
      status: 'finished',
      logged: [],
    });
  });

  it('undoes the last set from rest, work and finish, restoring its numbers', () => {
    const resting = run([start, { type: 'ADJUST_VALUE', delta: -1 }, log(1)]);
    expect(run([{ type: 'UNDO_LAST_SET' }], resting)).toMatchObject({
      status: 'working',
      cursor: { exerciseIndex: 0, setNumber: 1 },
      draft: { value: 9 },
      logged: [],
    });
    const nextExercise = run(
      [log(2), { type: 'SKIP_REST' }],
      run([{ type: 'SKIP_REST' }], resting),
    );
    expect(run([{ type: 'UNDO_LAST_SET' }], nextExercise)).toMatchObject({
      cursor: { exerciseIndex: 0, setNumber: 2 },
    });
    const done = run([log(3)], nextExercise);
    expect(run([{ type: 'UNDO_LAST_SET' }], done)).toMatchObject({
      status: 'working',
      cursor: { exerciseIndex: 1, setNumber: 1 },
    });
  });

  it('does nothing on undo with no sets', () => {
    const working = run([start]);
    expect(playerReducer(workout, working, { type: 'UNDO_LAST_SET' })).toBe(working);
  });

  it('ignores unrelated events while working', () => {
    const working = run([start]);
    expect(playerReducer(workout, working, { type: 'SKIP_REST' })).toBe(working);
  });
});

describe('selectors', () => {
  it('counts sets and finds the current item', () => {
    expect(totalSets(workout)).toBe(3);
    expect(loggedCount(initialPlayerState)).toBe(0);
    expect(currentItem(workout, initialPlayerState)).toBeNull();
    expect(currentItem(workout, run([start]))?.exercise.id).toBe('squat');
    expect(restRemainingSec(initialPlayerState, T0)).toBe(0);
    expect(cursorAt(plan([]), 0)).toBeNull();
  });

  it('throws on a cursor outside the plan (programming error)', () => {
    expect(() =>
      playerReducer(
        workout,
        {
          status: 'working',
          sessionId: 's',
          startedAt: 0,
          cursor: { exerciseIndex: 9, setNumber: 1 },
          draft: { value: 1, weightKg: null },
          logged: [],
        },
        log(1),
      ),
    ).toThrow(RangeError);
  });
});

describe('muscle map player selectors', () => {
  it("lists the current exercise's logged sets and resets on the next exercise", () => {
    expect(currentExerciseLogged(initialPlayerState)).toEqual([]);
    expect(currentExerciseLogged(run([start]))).toEqual([]);
    const afterOne = run([start, log(1), { type: 'SKIP_REST' }]);
    expect(currentExerciseLogged(afterOne).map((set) => set.id)).toEqual(['set-1']);
    const atPlank = run([start, log(1), { type: 'SKIP_REST' }, log(2)]);
    expect(currentExerciseLogged(atPlank)).toEqual([]);
  });

  it('names the exercise just finished only in the rest that follows its last set', () => {
    expect(finishedItem(workout, run([start, log(1)]))).toBeNull();
    const done = run([start, log(1), { type: 'SKIP_REST' }, log(2)]);
    expect(finishedItem(workout, done)?.exercise.id).toBe('squat');
    expect(finishedItem(workout, run([start]))).toBeNull();
  });

  it('formats seconds as m:ss', () => {
    expect(toClock(75)).toBe('1:15');
    expect(toClock(5)).toBe('0:05');
    expect(toClock(-3)).toBe('0:00');
  });
});

describe('skipExercise (it hurts, no time)', () => {
  const three = plan([planned('squat'), planned('row'), planned('plank')]);
  const play = (events: PlayerEvent[]) =>
    events.reduce((state, event) => playerReducer(three, state, event), initialPlayerState);

  it('drops an exercise with no sets done and starts the next one', () => {
    const skipped = skipExercise(three, play([start]), T0);
    expect(skipped.plan.items.map((item) => item.exercise.id)).toEqual(['row', 'plank']);
    expect(skipped.state).toMatchObject({
      status: 'working',
      cursor: { exerciseIndex: 0, setNumber: 1 },
      draft: { value: 10, weightKg: 12 },
    });
  });

  it('keeps the sets already done, skips the rest of them and the rest timer', () => {
    const skipped = skipExercise(three, play([start, log(1)]), T0);
    expect(skipped.plan.items.map((item) => item.sets)).toEqual([1, 2, 2]);
    expect(skipped.state).toMatchObject({
      status: 'working',
      cursor: { exerciseIndex: 1, setNumber: 1 },
      logged: [{ id: 'set-1' }],
    });
  });

  it('keeps Undo working after a skip', () => {
    const skipped = skipExercise(three, play([start, log(1)]), T0);
    const next = playerReducer(skipped.plan, skipped.state, log(2));
    expect(next).toMatchObject({ logged: [{ exerciseId: 'squat' }, { exerciseId: 'row' }] });
    const undone = playerReducer(skipped.plan, next, { type: 'UNDO_LAST_SET' });
    expect(undone).toMatchObject({ cursor: { exerciseIndex: 1, setNumber: 1 } });
    const backToFirst = playerReducer(skipped.plan, undone, { type: 'UNDO_LAST_SET' });
    expect(backToFirst).toMatchObject({ cursor: { exerciseIndex: 0, setNumber: 1 } });
  });

  it('finishes when the last exercise is skipped', () => {
    const rest: PlayerEvent = { type: 'SKIP_REST' };
    const lastUp = play([start, log(1), rest, log(2), rest, log(3), rest, log(4), rest]);
    expect(hasNextExercise(three, lastUp)).toBe(false);
    const skipped = skipExercise(three, lastUp, T0 + 600_000);
    expect(skipped.state).toMatchObject({ status: 'finished', finishedAt: T0 + 600_000 });
  });

  it('does nothing before the workout starts', () => {
    expect(skipExercise(three, initialPlayerState, T0)).toEqual({
      plan: three,
      state: initialPlayerState,
    });
    expect(hasNextExercise(three, initialPlayerState)).toBe(false);
  });
});
