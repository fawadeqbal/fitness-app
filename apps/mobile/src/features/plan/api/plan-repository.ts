import type { AgendaDay, PlannedDay, WorkoutPlan } from '@fitness/core';

/** Where plans come from. A Supabase version replaces the mock without touching hooks or screens. */
export interface PlanRepository {
  /** Today's workout: the generated one, else the first the person planned; null on a rest day. */
  getToday(now: number): Promise<WorkoutPlan | null>;
  getById(planId: string): Promise<WorkoutPlan | null>;
  /** Today and the following days: the workout (or rest) and where the person will train. */
  getAhead(now: number, days: number): Promise<PlannedDay[]>;
  /** The weekly calendar for the given dates: the generated workout plus what the person added. */
  getAgenda(days: readonly string[]): Promise<AgendaDay[]>;
}
