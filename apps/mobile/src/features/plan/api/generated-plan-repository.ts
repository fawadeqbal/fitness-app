import {
  adaptPlanForMood,
  dateOfAutoPlan,
  focusOfQuickPlan,
  planAhead,
  planForDate,
  quickPlan,
  scheduledPlanDate,
  spotOfAutoPlan,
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
 * by "move to tomorrow", built for the home or gym picked for each day, and adapted to today's
 * mood. Plan ids encode the date and place, so the player rebuilds exactly the plan shown.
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
  type Loaded = Awaited<ReturnType<typeof load>>;
  const today = () => localIsoDate(clock());
  /** Only today's workout follows today's mood; days ahead show the plan as written. */
  const adaptIfToday = (plan: WorkoutPlan | null, data: Loaded, date: string | null) => {
    if (!plan || !data.profile) return plan;
    if (date !== scheduledPlanDate(data.profile.trainingDays, data.checkIns, today())) return plan;
    const mood = data.checkIns.find((checkIn) => checkIn.day === today())?.mood ?? null;
    return adaptPlanForMood(plan, mood);
  };

  const getAhead: PlanRepository['getAhead'] = async (now, days) => {
    const data = await load();
    if (!data.profile) return [];
    const ahead = planAhead({
      ...data,
      profile: data.profile,
      from: localIsoDate(now),
      days,
      options,
    });
    return ahead.map((day) => ({
      ...day,
      plan: adaptIfToday(day.plan, data, day.plan ? dateOfAutoPlan(day.plan.id) : null),
    }));
  };

  return {
    getAhead,
    getToday: async (now) => (await getAhead(now, 1))[0]?.plan ?? null,
    async getById(planId) {
      const data = await load();
      if (planId === STARTER_PLAN_ID) return starterPlan(data.catalogue, options);
      const focus = focusOfQuickPlan(planId);
      if (focus) {
        if (!data.profile) return null;
        const plan = quickPlan(data.profile, data.catalogue, focus, today(), options);
        // A quick workout is always today's, so it follows today's mood like the plan does.
        const mood = data.checkIns.find((checkIn) => checkIn.day === today())?.mood ?? null;
        return plan ? adaptPlanForMood(plan, mood) : null;
      }
      const date = dateOfAutoPlan(planId);
      if (!date || !data.profile) return null;
      const plan = planForDate(data.profile, data.catalogue, date, options, spotOfAutoPlan(planId));
      return adaptIfToday(plan, data, date);
    },
  };
}
