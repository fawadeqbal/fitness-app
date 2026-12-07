import {
  exerciseRecords,
  exerciseSessions,
  MS_PER_DAY,
  strengthMetric,
  strengthPoints,
} from '@fitness/core';

import { useSetsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { startOfLocalDay } from '@/lib/day';

/** Matches the Progress and player history window, so the same cached query is shared. */
const HISTORY_DAYS = 400;

/** One exercise's sessions, records and chart points. Derived on every render, never stored. */
export function useExerciseHistory(exerciseId: string) {
  const sets = useSetsSince(startOfLocalDay(now()) - HISTORY_DAYS * MS_PER_DAY);
  const sessions = exerciseSessions(exerciseId, sets.data ?? []);
  const metric = strengthMetric(sessions);
  return {
    isPending: sets.isPending,
    isError: sets.isError,
    refetch: () => void sets.refetch(),
    sessions,
    records: exerciseRecords(sessions),
    metric,
    points: strengthPoints(sessions, metric),
  };
}
