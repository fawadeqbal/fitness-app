import type { ChallengeEntry, ExerciseEntry } from '@fitness/core';

import {
  parseAdminUserPage,
  parseAuditEntries,
  parseChallengeRow,
  parseDashboardStats,
  parseExerciseRow,
  toChallengeRow,
  toExerciseRow,
} from '../index';

const exercise: ExerciseEntry = {
  id: 'push-up',
  name: { en: 'Push-up', ur: 'پُش اپ' },
  tip: { en: 'Keep a straight line.', ur: '' },
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps', 'shoulders'],
  category: 'strength',
  pattern: 'pushHorizontal',
  kit: ['mat'],
  places: ['home', 'gym'],
  level: 'beginner',
  setKind: 'reps',
  steps: { en: ['Hands under shoulders.', 'Lower and press.'], ur: ['ہاتھ کندھوں کے نیچے۔'] },
  mistakes: [{ title: { en: 'Hips sag', ur: '' }, fix: { en: 'Squeeze your glutes.', ur: '' } }],
  family: 'push-up',
  motionId: null,
  isPublished: true,
};

const challenge: ChallengeEntry = {
  id: '30000000-0000-4000-8000-000000000001',
  title: { en: 'December 12', ur: 'دسمبر ۱۲' },
  description: { en: 'Twelve workouts this month.', ur: '' },
  metric: 'workouts',
  target: 12,
  startsOn: '2026-12-01',
  endsOn: '2026-12-31',
  isPublished: true,
};

describe('exercise rows', () => {
  it('round-trips through the row shape', () => {
    expect(parseExerciseRow(toExerciseRow(exercise))).toEqual(exercise);
  });

  it('rejects unknown muscles and bad slugs', () => {
    const row = toExerciseRow(exercise);
    expect(() => parseExerciseRow({ ...row, primary_muscles: ['tail'] })).toThrow();
    expect(() => parseExerciseRow({ ...row, id: 'Push Up' })).toThrow();
    expect(() => parseExerciseRow({ ...row, primary_muscles: [] })).toThrow();
  });

  it('derives the coarse equipment class and checks the library facets', () => {
    const row = toExerciseRow({ ...exercise, kit: ['dumbbell', 'bench'] });
    expect(row.equipment).toBe('dumbbells');
    expect(() => parseExerciseRow({ ...row, category: 'dance' })).toThrow();
    expect(() => parseExerciseRow({ ...row, kit: ['spaceship'] })).toThrow();
    expect(() => parseExerciseRow({ ...row, places: [] })).toThrow();
    expect(() => parseExerciseRow({ ...row, steps_en: [''] })).toThrow();
    expect(() => parseExerciseRow({ ...row, mistakes: [{ title_en: 'x' }] })).toThrow();
  });
});

describe('challenge rows', () => {
  it('round-trips through the row shape', () => {
    expect(parseChallengeRow(toChallengeRow(challenge))).toEqual(challenge);
  });

  it('rejects a challenge that ends before it starts', () => {
    const row = { ...toChallengeRow(challenge), ends_on: '2026-11-30' };
    expect(() => parseChallengeRow(row)).toThrow();
  });
});

describe('admin results', () => {
  it('parses dashboard stats, coercing bigint strings', () => {
    const stats = parseDashboardStats({
      total_users: '3',
      new_users_7d: 1,
      active_users_7d: 1,
      workouts_7d: 2,
      sets_7d: 10,
      suspended_users: 0,
      published_exercises: 4,
      live_challenges: 1,
      daily: [{ day: '2026-12-03', workouts: 2, active_users: 1, new_users: 0 }],
    });
    expect(stats.totalUsers).toBe(3);
    expect(stats.daily[0]).toEqual({ day: '2026-12-03', workouts: 2, activeUsers: 1, newUsers: 0 });
  });

  it('parses a page of users with its total', () => {
    const page = parseAdminUserPage([
      {
        id: '00000000-0000-4000-8000-00000000000a',
        email: 'a@example.test',
        display_name: null,
        locale: 'en',
        created_at: '2026-12-01T10:00:00+00:00',
        workout_count: 2,
        last_workout_at: null,
        is_admin: false,
        suspended_at: '2026-12-02T10:00:00+00:00',
        total_count: 40,
      },
    ]);
    expect(page.total).toBe(40);
    expect(page.users[0]?.joinedAt).toBe(Date.parse('2026-12-01T10:00:00Z'));
    expect(page.users[0]?.suspendedAt).toBe(Date.parse('2026-12-02T10:00:00Z'));
  });

  it('returns an empty page with a zero total', () => {
    expect(parseAdminUserPage([])).toEqual({ users: [], total: 0 });
  });

  it('reads a guest (anonymous sign-in) row that has no email', () => {
    const page = parseAdminUserPage([
      {
        id: '00000000-0000-4000-8000-00000000000c',
        email: null,
        display_name: null,
        locale: 'en',
        created_at: '2026-12-06T10:00:00+00:00',
        workout_count: 0,
        last_workout_at: null,
        is_admin: false,
        suspended_at: null,
        total_count: 1,
      },
    ]);
    expect(page.users[0]?.email).toBeNull();
  });

  it('rejects an unreadable timestamp', () => {
    expect(() =>
      parseAuditEntries([
        {
          id: 1,
          actor_id: null,
          action: 'insert',
          target_type: 'exercises',
          target_id: 'x',
          created_at: 'soon',
        },
      ]),
    ).toThrow();
  });

  it('parses audit entries', () => {
    const [entry] = parseAuditEntries([
      {
        id: '7',
        actor_id: null,
        action: 'insert',
        target_type: 'exercises',
        target_id: 'push-up',
        created_at: '2026-12-03T07:00:00Z',
      },
    ]);
    expect(entry).toMatchObject({ id: 7, action: 'insert', targetId: 'push-up' });
  });
});
