import { durationMin } from './session-summary';

/**
 * Starter daily targets until onboarding sets personal ones (calorie targets will come from
 * Mifflin-St Jeor with safety floors; see the nutrition feature).
 */
export const DEFAULT_DAILY_GOALS = {
  /** The Exercise ring: active minutes (workouts, or Health Connect exercise when more). */
  moveMin: 30,
  /** The Move ring: active calories from Health Connect, Apple Fitness style. */
  moveKcal: 500,
  /** The Steps ring and the steps charts' goal line: a widely used daily target. */
  steps: 8000,
  eatKcal: 2000,
  drinkMl: 2500,
} as const;

export interface TimedSession {
  readonly startedAt: number;
  readonly finishedAt: number | null;
}

/** A timed session that sets can point back to. */
export interface TrackedSession extends TimedSession {
  readonly id: string;
}

/** The parts of a logged set that show a workout is still going. */
export interface SessionActivity {
  readonly sessionId: string;
  readonly completedAt: number;
}

/**
 * How long an unfinished workout keeps counting after its last set (or its start). Covers a long
 * rest; after that the workout was most likely left open, so it stops adding to the Move ring.
 */
export const OPEN_SESSION_GRACE_MS = 5 * 60_000;

const lastActivityAt = (session: TrackedSession, sets: readonly SessionActivity[]): number | null =>
  sets.reduce<number | null>(
    (last, set) =>
      set.sessionId === session.id && (last === null || set.completedAt > last)
        ? set.completedAt
        : last,
    null,
  );

const sessionMinutes = (
  session: TrackedSession,
  sets: readonly SessionActivity[],
  now: number,
): number => {
  if (session.finishedAt !== null) return durationMin(session.startedAt, session.finishedAt);
  const lastSetAt = lastActivityAt(session, sets);
  const quietAt = (lastSetAt ?? session.startedAt) + OPEN_SESSION_GRACE_MS;
  if (now <= quietAt) return durationMin(session.startedAt, now);
  return lastSetAt === null ? 0 : durationMin(session.startedAt, quietAt);
};

/**
 * Active minutes today. Finished sessions count in full; an unfinished one counts up to `now`
 * while it is live, and up to a few minutes after its last set once it has gone quiet.
 */
export const activeMinutes = (
  sessions: readonly TrackedSession[],
  sets: readonly SessionActivity[],
  now: number,
): number => sessions.reduce((sum, session) => sum + sessionMinutes(session, sets, now), 0);
