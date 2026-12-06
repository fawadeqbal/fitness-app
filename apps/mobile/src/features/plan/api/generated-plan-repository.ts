import {
  adaptPlanForMood,
  agenda,
  customWorkoutPlan,
  dateOfAutoPlan,
  entriesOn,
  entryIdOfCustomPlan,
  focusOfQuickPlan,
  planAhead,
  planForDate,
  programWeekOf,
  quickPlan,
  scheduledPlanDate,
  spotOfAutoPlan,
  STARTER_PLAN_ID,
  starterPlan,
  type LibraryExercise,
  type PlannedEntry,
  type PlannedWorkout,
  type TrainingProfile,
  type WorkoutPlan,
} from '@fitness/core';

import { localIsoDate } from '@/lib/day';

import type {
  CheckInCollection,
  PlannedEntryCollection,
  TrainingProfileCollection,
} from './plan-collections';
import type { PlanRepository } from './plan-repository';

/** Moves logged in seconds rather than reps. */
const TIMED_EXERCISES: ReadonlySet<string> = new Set(['plank', 'farmer-carry']);
const options = { isTimed: (id: string) => TIMED_EXERCISES.has(id) };

const isWorkout = (entry: PlannedEntry): entry is PlannedWorkout => entry.kind === 'workout';

/** The generated plan for one date, with the app's timed moves (used by the plan reveal). */
export const generatePlanFor = (
  profile: TrainingProfile,
  catalogue: readonly LibraryExercise[],
  isoDate: string,
): WorkoutPlan | null => planForDate(profile, catalogue, isoDate, options);

interface Dependencies {
  profiles: TrainingProfileCollection;
  checkIns: CheckInCollection;
  entries: PlannedEntryCollection;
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
  entries,
  exercises,
  clock,
}: Dependencies): PlanRepository {
  const load = async () => {
    const [profile] = await profiles.list();
    return {
      profile,
      checkIns: await checkIns.list(),
      entries: await entries.list(),
      catalogue: await exercises(),
    };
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

  /** A workout the person built (or a generated one they edited or moved), ready to play. */
  const customPlan = (data: Loaded, workout: PlannedWorkout) =>
    customWorkoutPlan(
      workout,
      data.catalogue,
      data.profile ? programWeekOf(data.profile, workout.day) : undefined,
    );

  return {
    getAhead,
    async getToday(now) {
      const generated = (await getAhead(now, 1))[0]?.plan ?? null;
      if (generated) return generated;
      const data = await load();
      const planned = entriesOn(data.entries, localIsoDate(now)).find(isWorkout);
      return planned ? customPlan(data, planned) : null;
    },
    async getAgenda(days) {
      const data = await load();
      return agenda({ ...data, profile: data.profile ?? null, options }, days).map((day) => ({
        ...day,
        plan: adaptIfToday(day.plan, data, day.plan ? dateOfAutoPlan(day.plan.id) : null),
      }));
    },
    async getById(planId) {
      const data = await load();
      const entryId = entryIdOfCustomPlan(planId);
      if (entryId) {
        const workout = data.entries.filter(isWorkout).find((entry) => entry.id === entryId);
        return workout ? customPlan(data, workout) : null;
      }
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
