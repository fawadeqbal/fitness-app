import { filterExercises, type LibraryExercise } from '../library/exercises';
import { libraryExercise } from './fixtures';
import { badgeStatuses, type BadgeStats } from '../motivation/badges';
import { challengeProgress, challengeStatus, type Challenge } from '../motivation/challenges';
import {
  canEnable,
  DEFAULT_REMINDERS,
  isValidTime,
  remindersToSchedule,
  usualTrainingTime,
  habitReminderTime,
  effectiveReminder,
  shiftTime,
} from '../motivation/reminders';
import { MS_PER_DAY } from '../progress/daily';

describe('badges', () => {
  const none: BadgeStats = {
    sessionsFinished: 0,
    weeklyStreak: 0,
    personalRecords: 0,
    earlyBirdSessions: 0,
    daysWithMeals: 0,
    waterGoalDays: 0,
    weighIns: 0,
    challengesCompleted: 0,
  };

  it('shows progress toward each badge and marks earned ones', () => {
    const statuses = badgeStatuses({ ...none, sessionsFinished: 12, waterGoalDays: 2 });
    const byId = Object.fromEntries(statuses.map((s) => [s.id, s]));
    expect(byId['first-workout']).toMatchObject({ isEarned: true, progress: 1 });
    expect(byId['ten-workouts']).toMatchObject({ isEarned: true, current: 10, goal: 10 });
    expect(byId.hydrated).toMatchObject({ isEarned: false, current: 2, goal: 3 });
    expect(badgeStatuses(none).every((s) => !s.isEarned)).toBe(true);
  });
});

describe('challenges', () => {
  const start = 10 * MS_PER_DAY;
  const challenge: Challenge = {
    id: 'c',
    title: { en: 'Move week', ur: 'حرکت کا ہفتہ' },
    description: { en: '', ur: '' },
    metric: 'active_minutes',
    target: 100,
    startsAt: start,
    endsAt: start + 6 * MS_PER_DAY,
  };
  const activity = {
    workouts: [],
    sets: [],
    active_minutes: [
      { at: start - 1, value: 500 },
      { at: start + 1, value: 40 },
      { at: start + 6 * MS_PER_DAY + 10, value: 30 },
      { at: start + 7 * MS_PER_DAY, value: 500 },
    ],
  };

  it('knows whether it is upcoming, active or ended', () => {
    expect(challengeStatus(challenge, start - 1)).toBe('upcoming');
    expect(challengeStatus(challenge, start + 6 * MS_PER_DAY + 1)).toBe('active');
    expect(challengeStatus(challenge, start + 7 * MS_PER_DAY)).toBe('ended');
  });

  it('counts only activity inside the window, including the whole last day', () => {
    expect(challengeProgress(challenge, activity, start + MS_PER_DAY)).toEqual({
      status: 'active',
      value: 70,
      target: 100,
      ratio: 0.7,
      isComplete: false,
      daysLeft: 6,
    });
    expect(challengeProgress(challenge, activity, start - MS_PER_DAY).daysLeft).toBe(7);
    const done = challengeProgress({ ...challenge, target: 50 }, activity, start + 8 * MS_PER_DAY);
    expect(done).toMatchObject({ status: 'ended', ratio: 1, isComplete: true, daysLeft: 0 });
  });
});

describe('reminders', () => {
  it('allows at most two a day', () => {
    const one = DEFAULT_REMINDERS.map((r) =>
      r.kind === 'workout' ? { ...r, isEnabled: true } : r,
    );
    expect(canEnable(one, 'water')).toBe(true);
    const two = one.map((r) => (r.kind === 'water' ? { ...r, isEnabled: true } : r));
    expect(canEnable(two, 'meals')).toBe(false);
    expect(canEnable(two, 'water')).toBe(true);
  });

  it('schedules enabled, valid reminders, earliest first, capped at two', () => {
    const all = [
      { kind: 'meals' as const, isEnabled: true, hour: 20, minute: 30, isHabitTimed: false },
      { kind: 'workout' as const, isEnabled: true, hour: 18, minute: 0, isHabitTimed: false },
      { kind: 'water' as const, isEnabled: true, hour: 25, minute: 0, isHabitTimed: false },
    ];
    expect(remindersToSchedule(all).map((r) => r.kind)).toEqual(['workout', 'meals']);
    expect(
      remindersToSchedule([
        ...all,
        { kind: 'water', isEnabled: true, hour: 9, minute: 0, isHabitTimed: false },
      ]).map((r) => r.kind),
    ).toEqual(['water', 'workout']);
  });

  it('learns the usual training time from the median start, rounded to 15 minutes', () => {
    const at = (hour: number, minute: number) => hour * 60 + minute;
    expect(usualTrainingTime([at(18, 5), at(18, 40)])).toBeNull();
    expect(usualTrainingTime([at(18, 5), at(23, 30), at(18, 20)])).toEqual({
      hour: 18,
      minute: 15,
    });
    expect(usualTrainingTime([at(7, 0), at(7, 30), at(19, 0), at(7, 10)])).toEqual({
      hour: 7,
      minute: 15,
    });
  });

  it('times a habit-following workout nudge half an hour before the usual start', () => {
    const workout = {
      kind: 'workout' as const,
      isEnabled: true,
      hour: 18,
      minute: 0,
      isHabitTimed: true,
    };
    const water = {
      kind: 'water' as const,
      isEnabled: true,
      hour: 6,
      minute: 30,
      isHabitTimed: false,
    };
    expect(habitReminderTime({ hour: 0, minute: 15 })).toEqual({ hour: 23, minute: 45 });
    expect(effectiveReminder(workout, null)).toEqual(workout);
    expect(
      effectiveReminder({ ...workout, isHabitTimed: false }, { hour: 7, minute: 0 }).hour,
    ).toBe(18);
    expect(remindersToSchedule([workout, water], { hour: 6, minute: 30 })).toEqual([
      { ...workout, hour: 6, minute: 0 },
      water,
    ]);
  });

  it('validates and shifts times around midnight', () => {
    expect(isValidTime(23, 59)).toBe(true);
    expect(isValidTime(12, 60)).toBe(false);
    expect(isValidTime(1.5, 0)).toBe(false);
    expect(shiftTime(23, 45, 30)).toEqual({ hour: 0, minute: 15 });
    expect(shiftTime(0, 0, -15)).toEqual({ hour: 23, minute: 45 });
  });
});

describe('exercise library', () => {
  const move = (id: string, en: string, extra: Partial<LibraryExercise>): LibraryExercise =>
    libraryExercise(id, { name: { en, ur: en }, ...extra });
  const library = [
    move('row', 'Row', {
      primaryMuscles: ['lats'],
      secondaryMuscles: ['biceps'],
      kit: ['dumbbell'],
    }),
    move('curl', 'Curl', { primaryMuscles: ['biceps'], kit: ['dumbbell'] }),
    move('plank', 'Plank', { primaryMuscles: ['abs'], level: 'intermediate' }),
  ];

  it('puts primary movers first for a muscle', () => {
    expect(filterExercises(library, { muscle: 'biceps' }, 'en').map((e) => e.id)).toEqual([
      'curl',
      'row',
    ]);
  });

  it('filters by equipment, level and name, sorted by name', () => {
    expect(filterExercises(library, { kit: 'dumbbell' }, 'en').map((e) => e.id)).toEqual([
      'curl',
      'row',
    ]);
    expect(filterExercises(library, { level: 'intermediate' }, 'en').map((e) => e.id)).toEqual([
      'plank',
    ]);
    expect(filterExercises(library, { query: ' PLA ' }, 'en').map((e) => e.id)).toEqual(['plank']);
    expect(filterExercises(library, { query: 'zzz' }, 'en')).toEqual([]);
  });
});
