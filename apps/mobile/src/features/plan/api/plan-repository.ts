import type { PlannedDay, WorkoutPlan } from '@fitness/core';

/** Where plans come from. A Supabase version replaces the mock without touching hooks or screens. */
export interface PlanRepository {
  /** Today's planned workout, or null on a rest day. */
  getToday(now: number): Promise<WorkoutPlan | null>;
  getById(planId: string): Promise<WorkoutPlan | null>;
  /** Today and the following days: the workout (or rest) and where the person will train. */
  getAhead(now: number, days: number): Promise<PlannedDay[]>;
}
