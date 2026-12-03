import { activeMinutes, DEFAULT_DAILY_GOALS } from '@fitness/core';

import { now } from '@/lib/clock';
import { useSessionsSince } from '@/features/workout-player';

const startOfLocalDay = (at: number): number => {
  const date = new Date(at);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** Today's rings and whether today's plan is already done. Derived, never stored. */
export function useTodayProgress(planId: string | undefined) {
  const at = now();
  const { data: sessions = [] } = useSessionsSince(startOfLocalDay(at));
  return {
    moveMin: activeMinutes(sessions, at),
    eatKcal: 0,
    drinkMl: 0,
    goals: DEFAULT_DAILY_GOALS,
    isPlanDone: sessions.some(
      (session) => session.planId === planId && session.finishedAt !== null,
    ),
  };
}
