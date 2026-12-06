import type { DayTotal } from './daily';

/** How big a day was: 0 rest, 1 short, 2 solid, 3 big. */
export type DayIntensity = 0 | 1 | 2 | 3;

const DAYS_IN_WEEK = 7;
/** Under half the daily goal is a short day; one and a half times the goal or more is a big one. */
const SHORT_SHARE = 0.5;
const BIG_SHARE = 1.5;

/** Buckets a day's active minutes against the daily goal (a goal of 0 counts any minutes as solid). */
export const dayIntensity = (minutes: number, goalMin: number): DayIntensity => {
  if (minutes <= 0) return 0;
  if (goalMin <= 0) return 2;
  if (minutes < goalMin * SHORT_SHARE) return 1;
  if (minutes < goalMin * BIG_SHARE) return 2;
  return 3;
};

/**
 * Turns day totals (oldest first, starting on a Monday) into weeks of seven levels for the
 * training calendar. Days that start after `at` have not happened yet and come back as `null`.
 */
export const calendarWeeks = (
  days: readonly DayTotal[],
  goalMin: number,
  at: number,
): (DayIntensity | null)[][] => {
  const weeks: (DayIntensity | null)[][] = [];
  days.forEach((day, index) => {
    const week = Math.floor(index / DAYS_IN_WEEK);
    weeks[week] ??= [];
    weeks[week].push(day.dayStart > at ? null : dayIntensity(day.total, goalMin));
  });
  return weeks;
};

/** Days in the range with any activity at all. */
export const activeDayCount = (days: readonly DayTotal[]): number =>
  days.filter((day) => day.total > 0).length;
