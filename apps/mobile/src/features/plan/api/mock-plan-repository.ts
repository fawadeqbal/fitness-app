import type { WorkoutPlan } from '@fitness/core';

import { FULL_BODY_B } from './mock-catalogue';
import type { PlanRepository } from './plan-repository';

export function createMockPlanRepository(
  plans: readonly WorkoutPlan[] = [FULL_BODY_B],
): PlanRepository {
  return {
    getToday: async () => plans[0] ?? null,
    getById: async (planId) => plans.find((plan) => plan.id === planId) ?? null,
  };
}
