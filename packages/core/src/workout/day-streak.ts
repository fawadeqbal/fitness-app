import { isoDayNumber, isoFromDayNumber, weekdayOf } from '../onboarding/plan-generator';
import type { Weekday } from '../onboarding/profile';

/**
 * Training-day streak that forgives one missed day (product plan: streaks with mercy).
 *
 * - Every day with a workout adds one, planned or not.
 * - A rest day (not in the plan) never breaks it.
 * - A missed planned day is forgiven when it is the only miss in a week; a second miss within
 *   seven days of the first ends the streak.
 * - Today never counts as missed: the day is not over.
 */
export const FORGIVEN_MISSES_PER_WINDOW = 1;
export const FORGIVENESS_WINDOW_DAYS = 7;
/** How far back the walk goes; older history is not loaded on the phone. */
export const MAX_STREAK_LOOKBACK_DAYS = 400;

export interface DayStreakInput {
  /** Local dates (YYYY-MM-DD) with at least one finished workout; duplicates are fine. */
  readonly trainedDates: readonly string[];
  readonly trainingDays: readonly Weekday[];
  /** Local date of today. */
  readonly today: string;
}

export interface DayStreak {
  /** Days trained in the current streak. */
  readonly days: number;
  /** The forgiven missed day inside the last week, if any: the next miss would end the streak. */
  readonly forgivenMissOn: string | null;
  readonly isTrainedToday: boolean;
}

/** Whether the forgiven miss is recent enough that another miss would break the streak. */
const isInWindow = (missDay: number, todayDay: number): boolean =>
  todayDay - missDay < FORGIVENESS_WINDOW_DAYS;

export const dayStreak = ({ trainedDates, trainingDays, today }: DayStreakInput): DayStreak => {
  const trained = new Set(trainedDates.map(isoDayNumber));
  const planned = new Set(trainingDays);
  const todayDay = isoDayNumber(today);
  const isTrainedToday = trained.has(todayDay);

  let days = isTrainedToday ? 1 : 0;
  const misses: number[] = [];
  for (let day = todayDay - 1; day > todayDay - MAX_STREAK_LOOKBACK_DAYS; day -= 1) {
    if (trained.has(day)) {
      days += 1;
      continue;
    }
    if (!planned.has(weekdayOf(isoFromDayNumber(day)))) continue;
    const recent = misses.filter((miss) => miss - day < FORGIVENESS_WINDOW_DAYS);
    if (recent.length >= FORGIVEN_MISSES_PER_WINDOW) break;
    misses.push(day);
  }

  // A miss before the first trained day of the streak is not part of it.
  const lastMiss = misses[0];
  const isInsideStreak = lastMiss !== undefined && days > 0;
  return {
    days,
    forgivenMissOn:
      isInsideStreak && isInWindow(lastMiss, todayDay) ? isoFromDayNumber(lastMiss) : null,
    isTrainedToday,
  };
};
