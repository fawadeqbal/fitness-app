import type { Weekday } from '../onboarding/profile';
import type { DayTotal } from './daily';

export type WeekDayStatus = 'done' | 'today' | 'rest' | 'open';

export interface WeekProgress {
  /** Monday first, one per day. */
  days: WeekDayStatus[];
  done: number;
  planned: number;
}

/**
 * This week's days for the Today strip: trained days are done, today is ringed, planned days
 * ahead are open and the rest are rest days. `minutesByDay` is Monday first.
 */
export const weekProgress = (
  minutesByDay: readonly DayTotal[],
  trainingDays: readonly Weekday[],
  today: Weekday,
): WeekProgress => {
  const days = minutesByDay.map((day, index): WeekDayStatus => {
    if (day.total > 0) return 'done';
    if (index === today) return 'today';
    return trainingDays.includes(index as Weekday) ? 'open' : 'rest';
  });
  return {
    days,
    done: days.filter((status) => status === 'done').length,
    planned: trainingDays.length,
  };
};
