import {
  adaptPlanForMood,
  dateOfAutoPlan,
  planForDate,
  scheduledPlanDate,
  STARTER_PLAN_ID,
  starterPlan,
  type LibraryExercise,
  type TrainingProfile,
  type WorkoutPlan,
} from '@fitness/core';

import { localIsoDate } from '@/lib/day';

import type { CheckInCollection, TrainingProfileCollection } from './plan-collections';
import type { PlanRepository } from './plan-repository';

/** Moves logged in seconds rather than reps. */
const TIMED_EXERCISES: ReadonlySet<string> = new Set(['plank', 'farmer-carry']);
const options = { isTimed: (id: string) => TIMED_EXERCISES.has(id) };

/** The generated plan for one date, with the app's timed moves (used by the plan reveal). */
export const generatePlanFor = (
  profile: TrainingProfile,
  catalogue: readonly LibraryExercise[],
  isoDate: string,
): WorkoutPlan | null => planForDate(profile, catalogue, isoDate, options);

interface Dependencies {
  profiles: TrainingProfileCollection;
  checkIns: CheckInCollection;
  exercises: () => Promise<readonly LibraryExercise[]>;
  clock: () => number;
}

/**
 * Plans generated on the device from the person's onboarding answers (works offline), shifted
 * by "move to tomorrow" and adapted to today's mood. Plan ids encode the date they were made
 * for, so the player can rebuild exactly the plan Today showed.
 */
export function createGeneratedPlanRepository({
  profiles,
  checkIns,
  exercises,
  clock,
}: Dependencies): PlanRepository {
  const load = async () => {
    const [profile] = await profiles.list();
    return { profile, checkIns: await checkIns.list(), catalogue: await exercises() };
  };
  const todaysMood = (all: Awaited<ReturnType<typeof load>>['checkIns']) =>
    all.find((checkIn) => checkIn.day === localIsoDate(clock()))?.mood ?? null;
  const adapt = (plan: WorkoutPlan | null, all: Awaited<ReturnType<typeof load>>['checkIns']) =>
    plan ? adaptPlanForMood(plan, todaysMood(all)) : null;

  return {
    async getToday(now) {
      const data = await load();
      if (!data.profile) return null;
      const date = scheduledPlanDate(data.profile.trainingDays, data.checkIns, localIsoDate(now));
      if (!date) return null;
      return adapt(planForDate(data.profile, data.catalogue, date, options), data.checkIns);
    },
    async getById(planId) {
      const data = await load();
      if (planId === STARTER_PLAN_ID) return starterPlan(data.catalogue, options);
      const date = dateOfAutoPlan(planId);
      if (!date || !data.profile) return null;
      return adapt(planForDate(data.profile, data.catalogue, date, options), data.checkIns);
    },
  };
}
