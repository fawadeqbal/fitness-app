import { durationMin } from './session-summary';

/**
 * Starter daily targets until onboarding sets personal ones (calorie targets will come from
 * Mifflin-St Jeor with safety floors; see the nutrition feature).
 */
export const DEFAULT_DAILY_GOALS = {
  moveMin: 30,
  eatKcal: 2000,
  drinkMl: 2500,
} as const;

export interface TimedSession {
  readonly startedAt: number;
  readonly finishedAt: number | null;
}

/** Active minutes from finished sessions; an unfinished one counts up to `now`. */
export const activeMinutes = (sessions: readonly TimedSession[], now: number): number =>
  sessions.reduce(
    (sum, session) => sum + durationMin(session.startedAt, session.finishedAt ?? now),
    0,
  );
