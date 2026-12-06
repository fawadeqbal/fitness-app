import { QUICK_FOCUSES, quickPlanId, type QuickFocus, type WorkoutPlan } from '@fitness/core';
import { useQueries } from '@tanstack/react-query';

import { useRepositories } from '@/providers/repositories';

import { planKeys } from './plan-keys';

export interface QuickWorkout {
  readonly focus: QuickFocus;
  readonly plan: WorkoutPlan;
}

/**
 * Every quick workout this person can play right now (one per focus), built by the same plan
 * repository the player reads, so the tile and the session always match. Focuses with no safe
 * moves are left out.
 */
export function useQuickPlans() {
  const { plans } = useRepositories();
  return useQueries({
    queries: QUICK_FOCUSES.map((focus) => ({
      queryKey: planKeys.byId(quickPlanId(focus)),
      queryFn: () => plans.getById(quickPlanId(focus)),
    })),
    combine: (results) => ({
      workouts: results.flatMap((result, index): QuickWorkout[] => {
        const focus = QUICK_FOCUSES[index];
        return focus && result.data ? [{ focus, plan: result.data }] : [];
      }),
      isPending: results.some((result) => result.isPending),
      isError: results.some((result) => result.isError),
      refetch: () => results.forEach((result) => void result.refetch()),
    }),
  });
}
