import {
  dailyQuests,
  dailyTip,
  predictSessionXp,
  totalForEntries,
  type WorkoutPlan,
} from '@fitness/core';

import { useMealsOn, useNutritionGoals } from '@/features/nutrition';
import { useActivitySummary } from '@/features/progress';
import { useSessionsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { daysAgo, localHour, startOfLocalDay } from '@/lib/day';

interface TodayExtrasInput {
  plan: WorkoutPlan | null | undefined;
  isPlanDone: boolean;
  hasCheckedIn: boolean;
  waterMl: number;
}

/** Quests, the coach tip and recent training load for Today. Derived on every render. */
export function useTodayExtras({ plan, isPlanDone, hasCheckedIn, waterMl }: TodayExtrasInput) {
  const at = now();
  const today = startOfLocalDay(at);
  const meals = useMealsOn(today);
  const nutrition = useNutritionGoals();
  const summary = useActivitySummary();
  // Since midnight yesterday: a stable query key (not `now - 48 h`, which changes every render).
  const recent = useSessionsSince(daysAgo(1, at));
  const goals = nutrition.data?.goals;
  const mealsLogged = meals.data?.length ?? 0;
  const plannedSets = plan ? plan.items.reduce((sum, item) => sum + item.sets, 0) : 0;
  const quests = dailyQuests({
    hasCheckedIn,
    workout: plan ? { isDone: isPlanDone, xp: predictSessionXp(plannedSets) } : null,
    mealsLogged,
    waterMl,
    waterGoalMl: goals?.waterMl ?? Number.POSITIVE_INFINITY,
  });
  const tip = dailyTip({
    streakWeeks: summary.streak,
    localHour: localHour(at),
    waterMl,
    waterGoalMl: goals?.waterMl ?? 0,
    mealsLogged,
    proteinG: totalForEntries(meals.data ?? []).proteinG,
    proteinGoalG: goals?.proteinG ?? 0,
    isRestDay: plan === null,
  });
  const sessionsLast48h = (recent.data ?? []).filter((s) => s.finishedAt !== null).length;
  return { quests, tip, sessionsLast48h, summary };
}
