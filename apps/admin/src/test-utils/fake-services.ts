import type {
  AdminAnalytics,
  AdminUser,
  AdminUserPage,
  AuditEntry,
  DashboardStats,
} from '@fitness/api';
import type { ChallengeEntry, ExerciseEntry, SiteSettings } from '@fitness/core';

import type { AuthUser } from '@/features/auth';
import type { Services } from '@/providers/services';

export const NOW = Date.parse('2026-12-03T12:00:00Z');
export const ADMIN: AuthUser = {
  id: '00000000-0000-4000-8000-0000000000ad',
  email: 'admin@example.test',
};

export const makeUser = (overrides: Partial<AdminUser> = {}): AdminUser => ({
  id: '00000000-0000-4000-8000-00000000000a',
  email: 'ayesha@example.test',
  displayName: 'Ayesha',
  locale: 'en',
  joinedAt: Date.parse('2026-11-01T10:00:00Z'),
  workoutCount: 12,
  lastWorkoutAt: Date.parse('2026-12-02T08:00:00Z'),
  isAdmin: false,
  suspendedAt: null,
  ...overrides,
});

export const makeExercise = (overrides: Partial<ExerciseEntry> = {}): ExerciseEntry => ({
  id: 'push-up',
  name: { en: 'Push-up', ur: 'پُش اپ' },
  tip: { en: 'Keep a straight line.', ur: '' },
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps'],
  category: 'strength',
  pattern: 'pushHorizontal',
  kit: [],
  places: ['home', 'gym'],
  level: 'beginner',
  setKind: 'reps',
  steps: { en: ['Hands under shoulders.', 'Lower your chest, then push up.'], ur: [] },
  mistakes: [{ title: { en: 'Hips sag', ur: '' }, fix: { en: 'Squeeze your glutes.', ur: '' } }],
  family: 'push-up',
  motionId: null,
  isPublished: true,
  ...overrides,
});

export const makeChallenge = (overrides: Partial<ChallengeEntry> = {}): ChallengeEntry => ({
  id: '30000000-0000-4000-8000-000000000001',
  title: { en: 'December 12', ur: '' },
  description: { en: 'Twelve workouts this month.', ur: '' },
  metric: 'workouts',
  target: 12,
  startsOn: '2026-12-01',
  endsOn: '2026-12-31',
  isPublished: true,
  ...overrides,
});

export const makeSiteSettings = (overrides: Partial<SiteSettings> = {}): SiteSettings => ({
  downloadUrl: 'https://github.com/example/pulse/releases/download/v1.4.0/pulse.apk',
  downloadLabel: { en: 'Download for Android', ur: 'اینڈرائیڈ کے لیے ڈاؤن لوڈ کریں' },
  downloadNote: { en: 'Version 1.4 · 38 MB', ur: '' },
  updatedAt: Date.parse('2026-12-01T09:00:00Z'),
  ...overrides,
});

export const makeStats = (overrides: Partial<DashboardStats> = {}): DashboardStats => ({
  totalUsers: 1280,
  newUsers7d: 64,
  activeUsers7d: 410,
  workouts7d: 1033,
  sets7d: 15210,
  suspendedUsers: 2,
  publishedExercises: 48,
  liveChallenges: 1,
  daily: [
    { day: '2026-12-01', workouts: 120, activeUsers: 90, newUsers: 8 },
    { day: '2026-12-02', workouts: 160, activeUsers: 110, newUsers: 11 },
    { day: '2026-12-03', workouts: 40, activeUsers: 33, newUsers: 2 },
  ],
  ...overrides,
});

export const makeAnalytics = (overrides: Partial<AdminAnalytics> = {}): AdminAnalytics => ({
  funnel: { signed_up: 200, onboarded: 160, first_workout: 120, three_workouts: 80 },
  cohorts: [
    { week: '2026-11-16', size: 50, retained: [40, 25, 20] },
    { week: '2026-11-23', size: 40, retained: [30, 18] },
    { week: '2026-11-30', size: 0, retained: [0] },
  ],
  features_7d: { workouts: 300, meals: 150, water: 120, weight: 60, coach: 90, check_ins: 200 },
  coach_messages_7d: 640,
  active_users_7d: 410,
  ...overrides,
});

/** In-memory fakes for every repository, with jest spies so tests can assert calls. */
export function createFakeServices(
  options: {
    user?: AuthUser | null;
    isAdmin?: boolean;
    users?: AdminUser[];
    exercises?: ExerciseEntry[];
    challenges?: ChallengeEntry[];
    stats?: DashboardStats;
    analytics?: AdminAnalytics;
    activity?: AuditEntry[];
    siteSettings?: SiteSettings;
  } = {},
) {
  let users = options.users ?? [makeUser()];
  let exercises = options.exercises ?? [makeExercise()];
  let challenges = options.challenges ?? [makeChallenge()];
  let siteSettings = options.siteSettings ?? makeSiteSettings();
  const page = (search: string): AdminUserPage => {
    const matching = users.filter(
      (u) => u.email.includes(search) || (u.displayName ?? '').includes(search),
    );
    return { users: matching, total: matching.length };
  };
  const services = {
    auth: {
      getUser: jest.fn(async () => (options.user === undefined ? ADMIN : options.user)),
      onChange: jest.fn(() => () => undefined),
      sendCode: jest.fn(async () => undefined),
      verifyCode: jest.fn(async () => ADMIN),
      signOut: jest.fn(async () => undefined),
      isAdmin: jest.fn(async () => options.isAdmin ?? true),
    },
    stats: {
      dashboard: jest.fn(async () => options.stats ?? makeStats()),
      recentActivity: jest.fn(async () => options.activity ?? []),
    },
    analytics: {
      load: jest.fn(async () => options.analytics ?? makeAnalytics()),
    },
    users: {
      list: jest.fn(async ({ search }: { search: string }) => page(search)),
      setSuspended: jest.fn(async (userId: string, isSuspended: boolean) => {
        users = users.map((u) =>
          u.id === userId ? { ...u, suspendedAt: isSuspended ? NOW : null } : u,
        );
      }),
      setAdmin: jest.fn(async (userId: string, isAdmin: boolean) => {
        users = users.map((u) => (u.id === userId ? { ...u, isAdmin } : u));
      }),
      remove: jest.fn(async (userId: string) => {
        users = users.filter((u) => u.id !== userId);
      }),
    },
    exercises: {
      list: jest.fn(async () => exercises),
      create: jest.fn(async (entry: ExerciseEntry) => {
        exercises = [...exercises, entry];
        return entry;
      }),
      update: jest.fn(async (entry: ExerciseEntry) => {
        exercises = exercises.map((e) => (e.id === entry.id ? entry : e));
        return entry;
      }),
      remove: jest.fn(async (id: string) => {
        exercises = exercises.filter((e) => e.id !== id);
      }),
    },
    challenges: {
      list: jest.fn(async () => challenges),
      create: jest.fn(async (challenge: ChallengeEntry) => {
        challenges = [...challenges, challenge];
        return challenge;
      }),
      update: jest.fn(async (challenge: ChallengeEntry) => {
        challenges = challenges.map((c) => (c.id === challenge.id ? challenge : c));
        return challenge;
      }),
      remove: jest.fn(async (id: string) => {
        challenges = challenges.filter((c) => c.id !== id);
      }),
    },
    siteSettings: {
      get: jest.fn(async () => siteSettings),
      update: jest.fn(async (next: SiteSettings) => {
        siteSettings = { ...next, updatedAt: NOW };
        return siteSettings;
      }),
    },
    clock: () => NOW,
    newId: () => '30000000-0000-4000-8000-0000000000ff',
  } satisfies Services;
  return services;
}
