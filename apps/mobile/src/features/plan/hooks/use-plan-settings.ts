import type { DailyCheckIn, Mood, TrainingProfile } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSyncNow } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { localIsoDate } from '@/lib/day';
import { newId } from '@/lib/ids';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { planKeys } from './plan-keys';

/**
 * The person's training profile, or null before onboarding. On a new device the server copy is
 * downloaded first, so a returning person is not asked to onboard again.
 */
export function useTrainingProfile() {
  const { trainingProfiles } = useRepositories();
  return useQuery({
    queryKey: planKeys.profile(),
    queryFn: async (): Promise<TrainingProfile | null> => {
      const local = await trainingProfiles.list();
      if (local[0]) return local[0];
      await trainingProfiles.pull().catch(reportError);
      return (await trainingProfiles.list())[0] ?? null;
    },
    networkMode: 'always',
  });
}

/** Saves the profile, then regenerates every plan that depends on it. */
export function useSaveTrainingProfile() {
  const { trainingProfiles } = useRepositories();
  const queryClient = useQueryClient();
  const syncNow = useSyncNow();
  return useMutation({
    mutationFn: (profile: TrainingProfile) => trainingProfiles.save(profile),
    onSuccess: (_result, profile) => {
      queryClient.setQueryData(planKeys.profile(), profile);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all }).catch(reportError);
      syncNow();
    },
  });
}

export function useCheckIns() {
  const { checkIns } = useRepositories();
  return useQuery({
    queryKey: planKeys.checkIns(),
    queryFn: () => checkIns.list(),
    networkMode: 'always',
  });
}

/** Today's check-in, if the person has made one. */
export function useTodayCheckIn() {
  const query = useCheckIns();
  const today = localIsoDate(now());
  return { ...query, data: query.data?.find((checkIn) => checkIn.day === today) ?? null };
}

type CheckInChange = Partial<Pick<DailyCheckIn, 'mood' | 'movedWorkout' | 'place' | 'isPlanOff'>>;

/**
 * Updates one day's check-in (one row per day; today unless `day` is given), then refreshes
 * every plan that depends on it. Future days are how people plan ahead (home or gym).
 */
export function useUpdateCheckIn() {
  const { checkIns } = useRepositories();
  const queryClient = useQueryClient();
  const syncNow = useSyncNow();
  return useMutation({
    mutationFn: async ({ day, ...change }: CheckInChange & { day?: string }) => {
      const target = day ?? localIsoDate(now());
      const existing = (await checkIns.list()).find((checkIn) => checkIn.day === target);
      await checkIns.save({
        id: existing?.id ?? newId(),
        day: target,
        mood: existing?.mood ?? null,
        movedWorkout: existing?.movedWorkout ?? false,
        place: existing?.place ?? null,
        isPlanOff: existing?.isPlanOff ?? false,
        ...change,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: planKeys.all }).catch(reportError);
      syncNow();
    },
  });
}

export const useSetMood = () => {
  const update = useUpdateCheckIn();
  return { ...update, setMood: (mood: Mood) => update.mutate({ mood }) };
};
