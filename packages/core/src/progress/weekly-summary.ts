import type { Weekday } from '../onboarding/profile';
import type { TimedSession } from '../workout/daily-goals';
import { sessionsNeededPerWeek } from '../workout/streak';
import type { LoggedSet } from '../workout/types';
import { periodTotals, type PeriodTotals } from './week-compare';

/**
 * The weekly summary on Today: on Sunday it looks back at the week that is ending, on Monday
 * at the week that just ended. Other days show nothing, so it stays a weekly moment.
 */
export const SUMMARY_SUNDAY: Weekday = 6;
export const SUMMARY_MONDAY: Weekday = 0;
const MS_PER_WEEK = 7 * 86_400_000;

/** Kind framing only: a light week is a fresh start, never a failure. */
export type WeeklySummaryMood = 'planMet' | 'onTheBoard' | 'freshStart';

export interface WeeklySummary {
  /** true on Sunday (this week so far), false on Monday (last week). */
  readonly isThisWeek: boolean;
  readonly week: PeriodTotals;
  readonly previous: PeriodTotals;
  readonly planned: number;
  readonly mood: WeeklySummaryMood;
  /** Minutes more than the week before; 0 when it was not more (no "down" message). */
  readonly minutesMore: number;
}

export interface WeeklySummaryInput {
  readonly sessions: readonly TimedSession[];
  readonly sets: readonly LoggedSet[];
  /** Local Monday 00:00 of the current week (time zones are an app concern). */
  readonly weekStart: number;
  readonly now: number;
  readonly today: Weekday;
  readonly plannedPerWeek: number;
}

export const weeklySummary = ({
  sessions,
  sets,
  weekStart,
  now,
  today,
  plannedPerWeek,
}: WeeklySummaryInput): WeeklySummary | null => {
  if (today !== SUMMARY_SUNDAY && today !== SUMMARY_MONDAY) return null;
  const isThisWeek = today === SUMMARY_SUNDAY;
  const from = isThisWeek ? weekStart : weekStart - MS_PER_WEEK;
  const to = isThisWeek ? now + 1 : weekStart;
  const week = periodTotals(sessions, sets, from, to);
  const previous = periodTotals(sessions, sets, from - MS_PER_WEEK, from);
  const mood: WeeklySummaryMood =
    week.workouts === 0
      ? 'freshStart'
      : week.workouts >= sessionsNeededPerWeek(plannedPerWeek)
        ? 'planMet'
        : 'onTheBoard';
  return {
    isThisWeek,
    week,
    previous,
    planned: plannedPerWeek,
    mood,
    minutesMore: Math.max(0, week.minutes - previous.minutes),
  };
};
