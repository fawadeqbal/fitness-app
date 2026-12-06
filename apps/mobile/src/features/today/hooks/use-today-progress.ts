import { activeMinutes, DEFAULT_DAILY_GOALS } from '@fitness/core';

import { useDayIntake, useNutritionGoals } from '@/features/nutrition';
import { usePlannedEntries } from '@/features/plan';
import { useSessionsSince, useSetsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { localIsoDate, startOfLocalDay } from '@/lib/day';

/** Today's rings (workouts plus activities ticked off) and whether today's plan is done. Derived. */
export function useTodayProgress(planId: string | undefined) {
  const at = now();
  const today = startOfLocalDay(at);
  const { data: sessions = [] } = useSessionsSince(today);
  const { data: sets = [] } = useSetsSince(today);
  const intake = useDayIntake(today);
  const nutrition = useNutritionGoals();
  const goals = nutrition.data?.goals;
  const { data: entries = [] } = usePlannedEntries();
  // Walks, runs and matches ticked off today count towards the Move ring too.
  const day = localIsoDate(at);
  const activityMin = entries.reduce(
    (sum, entry) =>
      entry.kind === 'activity' && entry.doneAt !== null && entry.day === day
        ? sum + entry.durationMin
        : sum,
    0,
  );
  return {
    moveMin: activeMinutes(sessions, sets, at) + activityMin,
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
