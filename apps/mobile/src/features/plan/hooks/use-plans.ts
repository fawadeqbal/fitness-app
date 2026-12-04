import {
  applyPlanChanges,
  PLAN_AHEAD_DAYS,
  type PlannedDay,
  type WorkoutPlan,
} from '@fitness/core';
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useAcceptedPlanChanges } from '@/features/coach';
import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';
import { useRepositories } from '@/providers/repositories';

import { planKeys } from './plan-keys';

/** The plan as the person will train it: base plan plus the coach changes they accepted. */
function useAdaptPlan() {
  const changes = useAcceptedPlanChanges();
  return useCallback(
    (plan: WorkoutPlan | null) => (plan ? applyPlanChanges(plan, changes) : null),
    [changes],
  );
}

export function useTodayPlan() {
  const { plans } = useRepositories();
  const adapt = useAdaptPlan();
  const at = now();
  return useQuery({
    queryKey: planKeys.today(localIsoDate(at)),
    queryFn: () => plans.getToday(at),
    select: adapt,
  });
}

export function usePlan(planId: string) {
  const { plans } = useRepositories();
  const adapt = useAdaptPlan();
  return useQuery({
    queryKey: planKeys.byId(planId),
    queryFn: () => plans.getById(planId),
    select: adapt,
  });
}

/** Today, tomorrow and the rest of the week: each day's workout (or rest) and where. */
export function usePlanAhead() {
  const { plans } = useRepositories();
  const adapt = useAdaptPlan();
  const at = now();
  return useQuery({
    queryKey: planKeys.ahead(localIsoDate(at)),
    queryFn: () => plans.getAhead(at, PLAN_AHEAD_DAYS),
    select: (days: PlannedDay[]) => days.map((day) => ({ ...day, plan: adapt(day.plan) })),
  });
}
