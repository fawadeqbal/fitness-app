import { activityDays, type ActivityDay, type DayTotal } from '@fitness/core';

import { useHealthAccess, useHealthHistory, useHealthTotalsToday } from '@/features/health';
import { now } from '@/lib/clock';
import { startOfLocalDay, weekDayStarts } from '@/lib/day';

const NO_MINUTES: readonly DayTotal[] = [];

/**
 * Today's Activity rings and this week's (Monday first), derived. Move and Steps come from the
 * same live Health Connect read as every other screen; Exercise is the larger of the app's
 * minutes and Health Connect's.
 */
export function useActivityRings(exerciseMinToday: number, minutesByDay = NO_MINUTES) {
  const access = useHealthAccess();
  const availability = access.data?.availability;
  const granted = availability === 'available' ? (access.data?.granted ?? []) : [];
  const totals = useHealthTotalsToday();
  const history = useHealthHistory('week', granted).data;
  const at = now();
  const todayStart = startOfLocalDay(at);
  const canRead = (metric: 'activeCalories' | 'steps') => granted.includes(metric);
  const today: ActivityDay = {
    dayStart: todayStart,
    moveKcal: canRead('activeCalories') ? Math.round(totals.activeCalories ?? 0) : null,
    exerciseMin: exerciseMinToday,
    steps: canRead('steps') ? Math.round(totals.steps ?? 0) : null,
  };
  const week = activityDays(
    weekDayStarts(at),
    {
      activeCalories: history?.activeCalories?.days,
      exercise: history?.exercise?.days,
      steps: history?.steps?.days,
    },
    minutesByDay,
  ).map((day) => (day.dayStart === todayStart ? today : day));
  return {
    today,
    week,
    /**
     * Health Connect is on this phone but Move or Steps is not shared: `connect` before anything
     * is shared, `share` when it is connected without them (so it never says "connect" twice).
     */
    healthHint:
      availability === undefined ||
      availability === 'unavailable' ||
      (canRead('activeCalories') && canRead('steps'))
        ? null
        : granted.length === 0
          ? ('connect' as const)
          : ('share' as const),
  };
}
