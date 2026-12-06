import type { TrainingProfile } from '@fitness/core';

import { createGeneratedPlanRepository } from '@/features/plan';
import { createTestRepositories } from '@/test-utils/render';

export const PROFILE: TrainingProfile = {
  id: 'user-1',
  displayName: 'Ayesha',
  goal: 'getFit',
  birthYear: 1998,
  heightCm: 165,
  sex: null,
  experience: 'new',
  place: 'home',
  equipment: [],
  gymKit: null,
  // Every day, so today has a workout whatever day the test runs.
  trainingDays: [0, 1, 2, 3, 4, 5, 6],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'none',
  isFasting: false,
  coachStyle: 'calm',
  planStartedOn: '2026-11-30',
  onboardedAt: 0,
};

/** Real generated plans and calendar over memory stores. */
export const withPlanner = async (profile: TrainingProfile | null = PROFILE) => {
  const base = createTestRepositories();
  const plans = createGeneratedPlanRepository({
    profiles: base.trainingProfiles,
    checkIns: base.checkIns,
    entries: base.plannedEntries,
    exercises: () => base.exercises.list(),
    clock: Date.now,
  });
  if (profile) await base.trainingProfiles.save(profile);
  return { ...base, plans };
};
