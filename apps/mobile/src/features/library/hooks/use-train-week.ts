import { compareWeeks } from '@fitness/core';

import { useTrainingProfile } from '@/features/plan';
import { useSessionsSince, useSetsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { startOfLocalWeek } from '@/lib/day';

const MS_PER_WEEK = 7 * 86_400_000;
/** Planned workouts a week when no plan is set yet (matches Progress). */
const PLANNED_SESSIONS_PER_WEEK = 3;

/** This week's workouts against the plan, and the weight moved next to last week. Derived. */
export function useTrainWeek() {
  const at = now();
  const weekStart = startOfLocalWeek(at);
  const since = weekStart - MS_PER_WEEK;
  const sessions = useSessionsSince(since);
  const sets = useSetsSince(since);
  const profile = useTrainingProfile();
  const finished = (sessions.data ?? []).filter((session) => session.finishedAt !== null);
  return {
    isReady: sessions.isSuccess && sets.isSuccess,
    planned: profile.data?.trainingDays.length ?? PLANNED_SESSIONS_PER_WEEK,
    week: compareWeeks(finished, sets.data ?? [], weekStart, at),
  };
}
