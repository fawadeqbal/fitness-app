import {
  activityForDays,
  goalsForOnboarding,
  latestWeightKg,
  toBodyProfileGoal,
  type TrainingProfile,
} from '@fitness/core';
import { useMutation } from '@tanstack/react-query';

import { useSaveGoals } from '@/features/nutrition';
import { useSaveTrainingProfile } from '@/features/plan';
import { useSaveWeight, useWeights } from '@/features/progress';
import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';
import { newId } from '@/lib/ids';
import { useRepositories } from '@/providers/repositories';

import { toProfile, type Answers } from '../model/answers';

const WEIGHT_EPSILON_KG = 0.05;

/**
 * Saves everything onboarding decided, on the device first (works offline, syncs later):
 * the training profile, calorie and water goals, and a starting weigh-in when it changed.
 */
export function useCompleteOnboarding(existing: TrainingProfile | null) {
  const { userId } = useRepositories();
  const saveProfile = useSaveTrainingProfile();
  const saveGoals = useSaveGoals();
  const saveWeight = useSaveWeight();
  const weights = useWeights();
  return useMutation({
    mutationFn: async (answers: Answers) => {
      const at = now();
      const profile = toProfile(answers, { userId, today: localIsoDate(at), now: at, existing });
      const goals = goalsForOnboarding(profile, answers);
      await saveGoals.mutateAsync({
        id: userId,
        goals,
        profile: {
          sex: profile.sex,
          ageYears: answers.ageYears,
          heightCm: profile.heightCm,
          activity: activityForDays(profile.trainingDays.length),
          goal: toBodyProfileGoal(profile.goal),
        },
      });
      const last = latestWeightKg(weights.data ?? []);
      if (last === null || Math.abs(last - answers.weightKg) > WEIGHT_EPSILON_KG) {
        await saveWeight.mutateAsync({ id: newId(), measuredAt: at, weightKg: answers.weightKg });
      }
      await saveProfile.mutateAsync(profile);
      return profile;
    },
  });
}
