import type { LibraryExercise } from '../library/exercises';
import { addDays, planForDate, usualSpot, type PlanOptions } from '../onboarding/plan-generator';
import type { TrainingProfile, TrainingSpot } from '../onboarding/profile';
import type { WorkoutPlan } from '../workout/types';
import { scheduledPlanDate, type DailyCheckIn } from './check-in';

/** How far ahead people can plan: today plus the next six days. */
export const PLAN_AHEAD_DAYS = 7;

/** One day in the plan-ahead view. */
export interface PlannedDay {
  /** YYYY-MM-DD, local. */
  readonly day: string;
  /** Where the person will train: what they picked for the day, else their usual place. */
  readonly spot: TrainingSpot;
  /** The person picked home or gym for this day (rather than their usual place). */
  readonly isSpotChosen: boolean;
  /** This day's workout was moved to the next day. */
  readonly isMoved: boolean;
  /** null on a rest day. */
  readonly plan: WorkoutPlan | null;
}

interface PlanAheadInput {
  readonly profile: TrainingProfile;
  readonly catalogue: readonly LibraryExercise[];
  readonly checkIns: readonly DailyCheckIn[];
  /** YYYY-MM-DD, local: the first day listed. */
  readonly from: string;
  readonly days: number;
  readonly options: PlanOptions;
}

/** The plan for one day: honours "move to tomorrow" and the home or gym picked for that day. */
export const planDay = (input: Omit<PlanAheadInput, 'from' | 'days'>, day: string): PlannedDay => {
  const checkIn = input.checkIns.find((entry) => entry.day === day);
  const chosen = checkIn?.place ?? null;
  const planDate = scheduledPlanDate(input.profile.trainingDays, input.checkIns, day);
  return {
    day,
    spot: chosen ?? usualSpot(input.profile),
    isSpotChosen: chosen !== null,
    isMoved: checkIn?.movedWorkout ?? false,
    plan: planDate
      ? planForDate(input.profile, input.catalogue, planDate, input.options, chosen)
      : null,
  };
};

/** Today, tomorrow and the days after: what to train each day and where. Pure. */
export const planAhead = ({ from, days, ...input }: PlanAheadInput): PlannedDay[] =>
  Array.from({ length: Math.max(0, days) }, (_, offset) => planDay(input, addDays(from, offset)));
