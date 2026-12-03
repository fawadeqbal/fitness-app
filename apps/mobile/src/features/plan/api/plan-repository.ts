import type { WorkoutPlan } from '@fitness/core';

/** Where plans come from. A Supabase version replaces the mock without touching hooks or screens. */
export interface PlanRepository {
  /** Today's planned workout, or null on a rest day. */
  getToday(now: number): Promise<WorkoutPlan | null>;
  getById(planId: string): Promise<WorkoutPlan | null>;
}
