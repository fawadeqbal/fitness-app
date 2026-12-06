import {
  applyPlanChanges,
  movesFromPlan,
  weekDates,
  type PlannedEntry,
  type PlannedWorkout,
  type WorkoutPlan,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { useAcceptedPlanChanges } from '@/features/coach';
import { useSyncNow } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { useCollectionRemove, useCollectionSave } from '@/lib/collection-hooks';
import { newId } from '@/lib/ids';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { planKeys } from './plan-keys';
import { useUpdateCheckIn } from './use-plan-settings';

/** One week of the calendar: each day's generated workout (with coach changes) and extras. */
export function useAgenda(weekStart: string) {
  const { plans } = useRepositories();
  const changes = useAcceptedPlanChanges();
  return useQuery({
    queryKey: planKeys.agenda(weekStart),
    queryFn: () => plans.getAgenda(weekDates(weekStart)),
    select: (days) =>
      days.map((day) => ({ ...day, plan: day.plan ? applyPlanChanges(day.plan, changes) : null })),
    networkMode: 'always',
  });
}

/** Everything the person put on the calendar (any day). */
export function usePlannedEntries() {
  const { plannedEntries } = useRepositories();
  return useQuery({
    queryKey: planKeys.entries(),
    queryFn: () => plannedEntries.list(),
    networkMode: 'always',
  });
}

/** Plans, today's workout and the calendar all read entries, so every write refreshes them. */
function useOnWritten() {
  const queryClient = useQueryClient();
  const syncNow = useSyncNow();
  return () => {
    queryClient.invalidateQueries({ queryKey: planKeys.all }).catch(reportError);
    syncNow();
  };
}

/** Adds or changes an entry: offline first, and the editor updates before storage does. */
export function useSaveEntry() {
  const { plannedEntries } = useRepositories();
  return useCollectionSave(planKeys.entries(), plannedEntries, useOnWritten());
}

/**
 * Changes a workout starting from its newest copy, not the one the screen last rendered. The
 * result goes into the cache at once, so a second quick tap (more sets, then more weight) builds
 * on the first instead of undoing it. The save itself stays optimistic and offline first.
 * Returns the copy it built on, for undo.
 */
export function useChangeWorkout(workout: PlannedWorkout) {
  const queryClient = useQueryClient();
  const saveEntry = useSaveEntry();
  return (change: (current: PlannedWorkout) => PlannedWorkout): PlannedWorkout => {
    const key = planKeys.entries();
    const cached = queryClient
      .getQueryData<readonly PlannedEntry[]>(key)
      ?.find((entry) => entry.id === workout.id);
    const current = cached?.kind === 'workout' ? cached : workout;
    const next = change(current);
    queryClient.setQueryData<readonly PlannedEntry[]>(key, (entries) =>
      entries?.map((entry) => (entry.id === next.id ? next : entry)),
    );
    saveEntry.mutate(next);
    return current;
  };
}

export function useRemoveEntry() {
  const { plannedEntries } = useRepositories();
  return useCollectionRemove(planKeys.entries(), plannedEntries, useOnWritten());
}

/** A new, empty workout on a day, ready for the editor. */
export const newWorkout = (day: string, name: string | null = null): PlannedWorkout => ({
  id: newId(),
  day,
  kind: 'workout',
  name,
  addedAt: now(),
  moves: [],
});

/**
 * Takes the generated workout off its day and returns an editable copy on `toDay` (the same day
 * to edit it, another day to move it). Generated plans are rebuilt from the profile each time,
 * so edits live on the copy.
 */
export function useDetachPlan() {
  const { i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const saveEntry = useSaveEntry();
  const updateCheckIn = useUpdateCheckIn();
  return useMutation({
    mutationFn: async ({ plan, day, toDay }: { plan: WorkoutPlan; day: string; toDay: string }) => {
      const copy: PlannedWorkout = {
        ...newWorkout(toDay, plan.name[locale]),
        moves: movesFromPlan(plan),
      };
      await saveEntry.mutateAsync(copy);
      await updateCheckIn.mutateAsync({ day, isPlanOff: true });
      return copy;
    },
  });
}

/** Removes the generated workout from a day, or puts it back (undo). */
export function useSetPlanOff() {
  const updateCheckIn = useUpdateCheckIn();
  return (day: string, isPlanOff: boolean) => updateCheckIn.mutate({ day, isPlanOff });
}
