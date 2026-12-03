import {
  MS_PER_DAY,
  programWeekOf,
  sessionRecords,
  type BestSet,
  type LoggedSet,
  type MuscleId,
} from '@fitness/core';

import { useExercises } from '@/features/library';
import { useTrainingProfile } from '@/features/plan';
import { now } from '@/lib/clock';
import { localIsoDate, startOfLocalDay } from '@/lib/day';

import { useSetsSince } from './use-workout-log';

/** Matches the Progress history window, so the same query is shared. */
const HISTORY_DAYS = 400;

export interface SessionHighlights {
  records: readonly BestSet[];
  primary: readonly MuscleId[];
  secondary: readonly MuscleId[];
  programWeek: number;
  nameOf: (exerciseId: string) => string;
}

/** What to celebrate after a workout: records beaten and muscles worked. Derived, never stored. */
export function useSessionHighlights(
  sessionId: string,
  sessionSets: readonly LoggedSet[],
  locale: 'en' | 'ur',
): SessionHighlights {
  const at = now();
  const history = useSetsSince(startOfLocalDay(at) - HISTORY_DAYS * MS_PER_DAY);
  const exercises = useExercises();
  const profile = useTrainingProfile();

  const earlier = (history.data ?? []).filter((set) => set.sessionId !== sessionId);
  const lookup = (id: string) => exercises.data?.find((exercise) => exercise.id === id);
  const worked = [...new Set(sessionSets.map((set) => set.exerciseId))]
    .map(lookup)
    .filter((exercise) => exercise !== undefined);
  const primary = [...new Set(worked.flatMap((exercise) => exercise.primaryMuscles))];
  const secondary = [...new Set(worked.flatMap((exercise) => exercise.secondaryMuscles))].filter(
    (muscle) => !primary.includes(muscle),
  );

  return {
    records: sessionRecords(sessionSets, earlier),
    primary,
    secondary,
    programWeek: profile.data ? programWeekOf(profile.data, localIsoDate(at)) : 1,
    nameOf: (id) => lookup(id)?.name[locale] ?? id,
  };
}
