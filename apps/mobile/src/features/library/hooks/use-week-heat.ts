import { muscleHeat, type HeatLevel, type MuscleId } from '@fitness/core';

import { useSetsSince } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { startOfLocalWeek } from '@/lib/day';

import { useExercises } from './use-exercises';

/** How hard each muscle worked since Monday, from logged sets. Derived on every render. */
export function useWeekHeat(): Partial<Record<MuscleId, HeatLevel>> {
  // Monday's start is stable all week, so the query key does not change between renders.
  const sets = useSetsSince(startOfLocalWeek(now()));
  const exercises = useExercises();
  const lookup = (id: string) => exercises.data?.find((exercise) => exercise.id === id);
  return muscleHeat(sets.data ?? [], lookup);
}
