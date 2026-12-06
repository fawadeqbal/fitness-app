import { addDays, type PlannedDay, type WorkoutPlan } from '@fitness/core';

import { localIsoDate } from '@/lib/day';

import { FULL_BODY_B } from './mock-catalogue';
import type { PlanRepository } from './plan-repository';

/** Fixed plans for tests and the prototype: the first trains today, the rest are rest days. */
export function createMockPlanRepository(
  plans: readonly WorkoutPlan[] = [FULL_BODY_B],
): PlanRepository {
  return {
    getToday: async () => plans[0] ?? null,
    getById: async (planId) => plans.find((plan) => plan.id === planId) ?? null,
    getAgenda: async (days) =>
      days.map((day, offset) => ({
        day,
        spot: 'gym',
        isSpotChosen: false,
        isMoved: false,
        plan: plans[offset] ?? null,
        entries: [],
      })),
    getAhead: async (now, days) =>
      Array.from({ length: days }, (_, offset): PlannedDay => ({
        day: addDays(localIsoDate(now), offset),
        spot: 'gym',
        isSpotChosen: false,
        isMoved: false,
        plan: plans[offset] ?? null,
      })),
  };
}
