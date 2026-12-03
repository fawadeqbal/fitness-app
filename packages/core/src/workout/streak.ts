/**
 * Weekly streaks with mercy (product plan): a week counts when the person trains on at least
 * 3 of 4 planned days, i.e. 75% of the plan rounded up. Missing a single day never breaks it.
 */
export const STREAK_WEEK_SHARE = 0.75;
const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
/** getUTCDay() is 0 for Sunday; weeks start on Monday. */
const MONDAY_OFFSET = 6;

export const sessionsNeededPerWeek = (plannedPerWeek: number): number =>
  Math.max(1, Math.ceil(plannedPerWeek * STREAK_WEEK_SHARE));

/** Monday 00:00 UTC of the week containing `epochMs`, as a week number since the epoch. */
const weekIndex = (epochMs: number): number => {
  const day = Math.floor(epochMs / MS_PER_DAY);
  const weekday = (new Date(day * MS_PER_DAY).getUTCDay() + MONDAY_OFFSET) % DAYS_PER_WEEK;
  return (day - weekday) / DAYS_PER_WEEK;
};

/**
 * Consecutive qualifying weeks up to now. The current week only adds once it qualifies;
 * until then it does not break the streak, because the week is not over.
 */
export const weeklyStreak = (
  sessionDaysMs: readonly number[],
  plannedPerWeek: number,
  now: number,
): number => {
  const needed = sessionsNeededPerWeek(plannedPerWeek);
  const daysPerWeek = new Map<number, Set<number>>();
  for (const at of sessionDaysMs) {
    const week = weekIndex(at);
    const days = daysPerWeek.get(week) ?? new Set<number>();
    days.add(Math.floor(at / MS_PER_DAY));
    daysPerWeek.set(week, days);
  }
  const qualifies = (week: number): boolean => (daysPerWeek.get(week)?.size ?? 0) >= needed;

  const thisWeek = weekIndex(now);
  let streak = qualifies(thisWeek) ? 1 : 0;
  for (let week = thisWeek - 1; qualifies(week); week -= 1) streak += 1;
  return streak;
};

export interface StreakWeek {
  /** Weeks since the epoch (Monday-based). */
  readonly week: number;
  readonly sessions: number;
  readonly needed: number;
  readonly isKept: boolean;
}

/** The last `count` weeks, oldest first, for the streak strip on the You screen. */
export const recentStreakWeeks = (
  sessionDaysMs: readonly number[],
  plannedPerWeek: number,
  now: number,
  count: number,
): StreakWeek[] => {
  const needed = sessionsNeededPerWeek(plannedPerWeek);
  const thisWeek = weekIndex(now);
  return Array.from({ length: count }, (_, index) => {
    const week = thisWeek - (count - 1 - index);
    const days = new Set(
      sessionDaysMs.filter((at) => weekIndex(at) === week).map((at) => Math.floor(at / MS_PER_DAY)),
    );
    return { week, sessions: days.size, needed, isKept: days.size >= needed };
  });
};
