import type { DailyCheckIn } from '../checkin/check-in';
import type { TrainingProfile } from '../onboarding/profile';
import { agenda, isFreeDay, weekDates, weekStartOf } from '../schedule/agenda';
import {
  addMove,
  clampActivityMinutes,
  customPlanId,
  customWorkoutPlan,
  defaultMove,
  entriesOn,
  entryIdOfCustomPlan,
  MOVE_LIMITS,
  movesFromPlan,
  removeMove,
  updateMove,
  type PlannedActivity,
  type PlannedWorkout,
} from '../schedule/planned-entry';
import { exerciseOfFreeLog, freeLogPlanId } from '../workout/free-log';
import { libraryExercise, plan, planned } from './fixtures';

const CATALOGUE = [
  libraryExercise('squat', { primaryMuscles: ['quads'] }),
  libraryExercise('push-up', { primaryMuscles: ['chest'] }),
  libraryExercise('plank', { primaryMuscles: ['abs'], setKind: 'timed' }),
];
const options = { isTimed: (id: string) => id === 'plank' };

const workout = (overrides: Partial<PlannedWorkout> = {}): PlannedWorkout => ({
  id: 'w1',
  day: '2026-12-08',
  kind: 'workout',
  name: null,
  addedAt: 2,
  moves: [defaultMove('squat', 'reps')],
  ...overrides,
});

const run: PlannedActivity = {
  id: 'a1',
  day: '2026-12-08',
  kind: 'activity',
  name: null,
  addedAt: 1,
  activity: 'run',
  durationMin: 30,
  doneAt: null,
};

// 2026-11-30 is a Monday; trains Mon, Wed, Fri at home.
const profile: TrainingProfile = {
  id: 'user-1',
  displayName: null,
  goal: 'getFit',
  birthYear: 2000,
  heightCm: 170,
  sex: null,
  experience: 'new',
  place: 'home',
  equipment: [],
  gymKit: null,
  trainingDays: [0, 2, 4],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'none',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-11-30',
  onboardedAt: 0,
};

const planOff = (day: string): DailyCheckIn => ({
  id: day,
  day,
  mood: null,
  movedWorkout: false,
  place: null,
  isPlanOff: true,
});

describe('planned workouts', () => {
  it('round-trips a custom plan id', () => {
    expect(entryIdOfCustomPlan(customPlanId('abc'))).toBe('abc');
    expect(entryIdOfCustomPlan('auto-2026-12-08')).toBeNull();
    expect(entryIdOfCustomPlan('custom-')).toBeNull();
  });

  it('starts a hand-added move at 3 x 10, or 3 x 30 s when timed', () => {
    expect(defaultMove('squat', 'reps')).toMatchObject({ sets: 3, target: 10, kind: 'reps' });
    expect(defaultMove('plank', 'timed')).toMatchObject({ target: 30, kind: 'timed' });
  });

  it('adds a move once, never past the limit, and removes it', () => {
    const base = workout();
    expect(addMove(base, defaultMove('squat', 'reps'))).toBe(base);
    const withPushUps = addMove(base, defaultMove('push-up', 'reps'));
    expect(withPushUps.moves.map((move) => move.exerciseId)).toEqual(['squat', 'push-up']);
    const full = workout({
      moves: Array.from({ length: MOVE_LIMITS.moves }, (_, i) => defaultMove(`m${i}`, 'reps')),
    });
    expect(addMove(full, defaultMove('extra', 'reps'))).toBe(full);
    expect(removeMove(withPushUps, 'squat').moves).toHaveLength(1);
  });

  it('keeps doses inside safe limits and treats 0 kg as bodyweight', () => {
    const base = addMove(workout(), defaultMove('plank', 'timed'));
    const changed = updateMove(base, 'squat', { sets: 99, target: 0, targetWeightKg: 900 });
    expect(changed.moves[0]).toMatchObject({ sets: 10, target: 1, targetWeightKg: 500 });
    expect(updateMove(changed, 'squat', { targetWeightKg: 0 }).moves[0]?.targetWeightKg).toBe(null);
    expect(updateMove(base, 'plank', { target: 2 }).moves[1]?.target).toBe(5);
    expect(updateMove(base, 'nope', { sets: 5 })).toEqual(base);
  });

  it('copies a generated plan into editable moves', () => {
    const generated = plan([planned('squat'), planned('push-up')]);
    expect(movesFromPlan(generated).map((move) => move.exerciseId)).toEqual(['squat', 'push-up']);
    expect(movesFromPlan(generated)[0]).not.toHaveProperty('exercise');
  });

  it('becomes a playable plan, skipping moves that left the catalogue', () => {
    const named = workout({
      name: 'Leg day',
      moves: [defaultMove('squat', 'reps'), defaultMove('gone', 'reps')],
    });
    const playable = customWorkoutPlan(named, CATALOGUE, 3);
    expect(playable?.id).toBe('custom-w1');
    expect(playable?.name.en).toBe('Leg day');
    expect(playable?.programWeek).toBe(3);
    expect(playable?.items.map((item) => item.exercise.id)).toEqual(['squat']);
    expect(customWorkoutPlan(workout(), CATALOGUE)?.name.en).toBe('My workout');
    expect(customWorkoutPlan(workout({ moves: [] }), CATALOGUE)).toBeNull();
  });

  it('lists a day in the order things were added', () => {
    expect(
      entriesOn([workout(), run, { ...run, id: 'a2', day: '2026-12-09' }], '2026-12-08'),
    ).toEqual([run, workout()]);
  });

  it('keeps activity minutes between 5 and 600', () => {
    expect(clampActivityMinutes(0)).toBe(5);
    expect(clampActivityMinutes(45)).toBe(45);
    expect(clampActivityMinutes(9000)).toBe(600);
  });
});

describe('weekly agenda', () => {
  it('starts weeks on Monday', () => {
    expect(weekStartOf('2026-12-06')).toBe('2026-11-30');
    expect(weekStartOf('2026-11-30')).toBe('2026-11-30');
    expect(weekDates('2026-11-30')).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
  });

  it('puts the generated workout and the extras on each day', () => {
    const days = agenda(
      { profile, catalogue: CATALOGUE, checkIns: [], entries: [workout(), run], options },
      ['2026-12-07', '2026-12-08'],
    );
    expect(days[0]?.plan?.id).toBe('auto-2026-12-07');
    expect(days[0]?.entries).toEqual([]);
    expect(days[1]?.plan).toBeNull();
    expect(days[1]?.entries.map(({ entry }) => entry.id)).toEqual(['a1', 'w1']);
    expect(days[1]?.entries[1]?.plan?.id).toBe('custom-w1');
    expect(days[1]?.entries[0]?.plan).toBeNull();
  });

  it('leaves out a generated workout the person took off', () => {
    const [monday] = agenda(
      { profile, catalogue: CATALOGUE, checkIns: [planOff('2026-12-07')], entries: [], options },
      ['2026-12-07'],
    );
    expect(monday?.plan).toBeNull();
    expect(monday && isFreeDay(monday)).toBe(true);
  });

  it('still holds what the person adds before onboarding', () => {
    const [day] = agenda(
      { profile: null, catalogue: CATALOGUE, checkIns: [], entries: [run], options },
      ['2026-12-08'],
    );
    expect(day?.plan).toBeNull();
    expect(day?.entries).toHaveLength(1);
    expect(day && isFreeDay(day)).toBe(false);
  });
});

describe('free logs', () => {
  it('names the session after the move', () => {
    expect(freeLogPlanId('squat')).toBe('log-squat');
    expect(exerciseOfFreeLog('log-squat')).toBe('squat');
    expect(exerciseOfFreeLog('log-')).toBeNull();
    expect(exerciseOfFreeLog('auto-2026-12-08')).toBeNull();
  });
});
