import { activeMinutes, DEFAULT_DAILY_GOALS } from '@fitness/core';

import { useDayIntake, useNutritionGoals } from '@/features/nutrition';
import { useSessionsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

/** Today's rings and whether today's plan is already done. Derived, never stored. */
export function useTodayProgress(planId: string | undefined) {
  const at = now();
  const today = startOfLocalDay(at);
  const { data: sessions = [] } = useSessionsSince(today);
  const intake = useDayIntake(today);
  const nutrition = useNutritionGoals();
  const goals = nutrition.data?.goals;
  return {
    moveMin: activeMinutes(sessions, at),
    eatKcal: intake.eatKcal,
    drinkMl: intake.drinkMl,
    goals: {
      moveMin: DEFAULT_DAILY_GOALS.moveMin,
      eatKcal: goals?.kcal ?? DEFAULT_DAILY_GOALS.eatKcal,
      drinkMl: goals?.waterMl ?? DEFAULT_DAILY_GOALS.drinkMl,
    },
    isPlanDone: sessions.some(
      (session) => session.planId === planId && session.finishedAt !== null,
    ),
  };
}
