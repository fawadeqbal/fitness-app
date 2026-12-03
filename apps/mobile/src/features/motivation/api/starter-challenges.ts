import type { Challenge } from '@fitness/core';

import { daysAgo, startOfLocalWeek } from '@/lib/day';

import type { ChallengeRepository } from './challenge-repository';

const DAYS_PER_WEEK = 7;

/**
 * Rolling starter challenges for prototype mode and for when no admin has published any yet:
 * one for this week and one for this month, so a new person always has something to join.
 * Ids are fixed UUIDs so a join survives restarts.
 */
export function createStarterChallengeRepository(clock: () => number): ChallengeRepository {
  return {
    async listPublished() {
      const at = clock();
      const weekStart = startOfLocalWeek(at);
      const today = new Date(at);
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
      // Day 0 of next month is the last day of this one.
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0).getTime();
      const starters: Challenge[] = [
        {
          id: '0c8a5d1e-3f7b-4c2a-9e6d-1b2c3d4e5f01',
          title: { en: 'Three-workout week', ur: 'ہفتے میں تین ورزشیں' },
          description: {
            en: 'Finish 3 workouts this week. Any length counts.',
            ur: 'اس ہفتے 3 ورزشیں مکمل کریں۔ چھوٹی ورزش بھی گنی جاتی ہے۔',
          },
          metric: 'workouts',
          target: 3,
          startsAt: weekStart,
          endsAt: daysAgo(-(DAYS_PER_WEEK - 1), weekStart),
        },
        {
          id: '0c8a5d1e-3f7b-4c2a-9e6d-1b2c3d4e5f02',
          title: { en: '300 active minutes', ur: '300 فعال منٹ' },
          description: {
            en: 'Move for 300 minutes this month, about 10 a day.',
            ur: 'اس مہینے 300 منٹ حرکت کریں، یعنی روزانہ تقریباً 10 منٹ۔',
          },
          metric: 'active_minutes',
          target: 300,
          startsAt: monthStart,
          endsAt: monthEnd,
        },
      ];
      return starters;
    },
  };
}
