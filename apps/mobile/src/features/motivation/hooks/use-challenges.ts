import {
  challengeProgress,
  durationMin,
  MS_PER_DAY,
  type ActivityLog,
  type Challenge,
  type ChallengeProgress,
} from '@fitness/core';
import { useQuery } from '@tanstack/react-query';

import { useSessionsSince, useSetsSince, useSyncNow } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { useCollectionQuery, useCollectionRemove, useCollectionSave } from '@/lib/collection-hooks';
import { startOfLocalDay } from '@/lib/day';
import { useRepositories } from '@/providers/repositories';

export const motivationKeys = {
  all: ['motivation'] as const,
  challenges: () => [...motivationKeys.all, 'challenges'] as const,
  joins: () => [...motivationKeys.all, 'joins'] as const,
  reminders: () => [...motivationKeys.all, 'reminders'] as const,
};

/** Challenges run for weeks; 120 days of logs cover any that are still visible. */
const ACTIVITY_DAYS = 120;

export interface ChallengeView {
  readonly challenge: Challenge;
  readonly progress: ChallengeProgress;
  /** The join row id, when joined. */
  readonly joinId: string | null;
}

export function useChallengeJoins() {
  const { challengeJoins } = useRepositories();
  return useCollectionQuery(motivationKeys.joins(), challengeJoins);
}

export function useJoinChallenge() {
  const { challengeJoins } = useRepositories();
  return useCollectionSave(motivationKeys.joins(), challengeJoins, useSyncNow());
}

export function useLeaveChallenge() {
  const { challengeJoins } = useRepositories();
  return useCollectionRemove(motivationKeys.joins(), challengeJoins, useSyncNow());
}

/** Published challenges with the person's progress, newest first; ended ones last. */
export function useChallenges() {
  const { challenges } = useRepositories();
  const at = now();
  const since = startOfLocalDay(at) - ACTIVITY_DAYS * MS_PER_DAY;
  const list = useQuery({
    queryKey: motivationKeys.challenges(),
    queryFn: () => challenges.listPublished(),
  });
  const joins = useChallengeJoins();
  const sessions = useSessionsSince(since);
  const sets = useSetsSince(since);

  const finished = (sessions.data ?? []).filter((session) => session.finishedAt !== null);
  const activity: ActivityLog = {
    workouts: finished.map((session) => ({
      at: session.finishedAt ?? session.startedAt,
      value: 1,
    })),
    active_minutes: finished.map((session) => ({
      at: session.startedAt,
      value: durationMin(session.startedAt, session.finishedAt ?? session.startedAt),
    })),
    sets: (sets.data ?? []).map((set) => ({ at: set.completedAt, value: 1 })),
  };
  const views: ChallengeView[] = (list.data ?? []).map((challenge) => ({
    challenge,
    progress: challengeProgress(challenge, activity, at),
    joinId: joins.data?.find((join) => join.challengeId === challenge.id)?.id ?? null,
  }));
  const order = { active: 0, upcoming: 1, ended: 2 } as const;
  views.sort((a, b) => order[a.progress.status] - order[b.progress.status]);

  return {
    views,
    isPending: list.isPending || joins.isPending,
    isError: list.isError || joins.isError,
    refetch: () => void list.refetch(),
  };
}
