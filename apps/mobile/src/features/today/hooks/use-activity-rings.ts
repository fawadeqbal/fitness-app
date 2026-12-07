import type { ActivityDay } from '@fitness/core';

import { useHealthAccess, useHealthTotalsToday } from '@/features/health';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

/**
 * Today's Activity rings, derived. Move and Steps come from the same live Health Connect read as
 * every other screen (null when not shared); Exercise is the app's minutes today.
 */
export function useActivityRings(exerciseMinToday: number): ActivityDay {
  const access = useHealthAccess();
  const granted = access.data?.availability === 'available' ? (access.data.granted ?? []) : [];
  const totals = useHealthTotalsToday();
  const canRead = (metric: 'activeCalories' | 'steps') => granted.includes(metric);
  return {
    dayStart: startOfLocalDay(now()),
    moveKcal: canRead('activeCalories') ? Math.round(totals.activeCalories ?? 0) : null,
    exerciseMin: exerciseMinToday,
    steps: canRead('steps') ? Math.round(totals.steps ?? 0) : null,
  };
}
