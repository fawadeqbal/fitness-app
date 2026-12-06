import type { TimedSession } from '../workout/daily-goals';
import { durationMin, totalVolumeKg } from '../workout/session-summary';
import type { LoggedSet } from '../workout/types';

/** What one stretch of time added up to. Only finished sessions count. */
export interface PeriodTotals {
  readonly workouts: number;
  readonly minutes: number;
  readonly sets: number;
  readonly volumeKg: number;
}

export interface WeekComparison {
  readonly thisWeek: PeriodTotals;
  readonly lastWeek: PeriodTotals;
}

const MS_PER_WEEK = 7 * 86_400_000;

const inRange = (at: number, from: number, to: number) => at >= from && at < to;

/** Totals for sessions and sets in [from, to). */
export const periodTotals = (
  sessions: readonly TimedSession[],
  sets: readonly LoggedSet[],
  from: number,
  to: number,
): PeriodTotals => {
  const finished = sessions.filter(
    (session) => session.finishedAt !== null && inRange(session.startedAt, from, to),
  );
  const periodSets = sets.filter((set) => inRange(set.completedAt, from, to));
  return {
    workouts: finished.length,
    minutes: finished.reduce(
      (sum, session) =>
        sum + durationMin(session.startedAt, session.finishedAt ?? session.startedAt),
      0,
    ),
    sets: periodSets.length,
    volumeKg: Math.round(totalVolumeKg(periodSets)),
  };
};

/**
 * This week so far against the whole of last week. The caller passes the local start of this
 * week, because time zones are an app concern.
 */
export const compareWeeks = (
  sessions: readonly TimedSession[],
  sets: readonly LoggedSet[],
  weekStart: number,
  now: number,
): WeekComparison => ({
  thisWeek: periodTotals(sessions, sets, weekStart, now + 1),
  lastWeek: periodTotals(sessions, sets, weekStart - MS_PER_WEEK, weekStart),
});
