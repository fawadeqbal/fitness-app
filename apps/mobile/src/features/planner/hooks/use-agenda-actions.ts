import type { PlannedActivity, PlannedEntry, WorkoutPlan } from '@fitness/core';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useDetachPlan, useRemoveEntry, useSaveEntry, useSetPlanOff } from '@/features/plan';
import { now } from '@/lib/clock';
import { reportError } from '@/lib/report-error';

import { useDayLabels } from './use-day-labels';

/** One thing on a day: the generated workout, or something the person added. */
export type AgendaItem =
  | { readonly kind: 'plan'; readonly day: string; readonly plan: WorkoutPlan }
  | {
      readonly kind: 'entry';
      readonly day: string;
      readonly entry: PlannedEntry;
      readonly plan: WorkoutPlan | null;
    };

/** Runs a change and offers Undo (rulebook: undo for deletes). */
type Run = (message: string, action: () => void, undo: () => void) => void;

/**
 * Everything people do to a day's items: play, open, edit, move, remove and tick off. The
 * generated workout is rebuilt from the profile, so editing or moving it works on a copy and
 * takes the original off its day.
 */
export function useAgendaActions(run: Run) {
  const { t } = useTranslation();
  const router = useRouter();
  const labels = useDayLabels();
  const detach = useDetachPlan();
  const setPlanOff = useSetPlanOff();
  const saveEntry = useSaveEntry();
  const removeEntry = useRemoveEntry();

  const openEditor = (entryId: string) =>
    router.push({ pathname: '/plan/workout/[entryId]', params: { entryId } });

  return {
    start: (planId: string) => router.push({ pathname: '/workout/[planId]', params: { planId } }),
    preview: (planId: string) =>
      router.push({ pathname: '/workout/preview/[planId]', params: { planId } }),
    openEditor,

    /** Workouts open the editor; activities are edited in a sheet by the caller. */
    editWorkout(item: AgendaItem) {
      if (item.kind === 'entry') {
        openEditor(item.entry.id);
        return;
      }
      detach
        .mutateAsync({ plan: item.plan, day: item.day, toDay: item.day })
        .then((copy) => openEditor(copy.id))
        .catch(reportError);
    },

    moveTo(item: AgendaItem, toDay: string) {
      const message = t('planner.moved', { day: labels.long(toDay) });
      if (item.kind === 'entry') {
        const { entry } = item;
        run(
          message,
          () => saveEntry.mutate({ ...entry, day: toDay }),
          () => saveEntry.mutate(entry),
        );
        return;
      }
      let copyId: string | null = null;
      run(
        message,
        () =>
          detach
            .mutateAsync({ plan: item.plan, day: item.day, toDay })
            .then((copy) => {
              copyId = copy.id;
            })
            .catch(reportError),
        () => {
          if (copyId) removeEntry.mutate(copyId);
          setPlanOff(item.day, false);
        },
      );
    },

    remove(item: AgendaItem) {
      const message = t('planner.removed', { day: labels.long(item.day) });
      if (item.kind === 'plan') {
        run(
          message,
          () => setPlanOff(item.day, true),
          () => setPlanOff(item.day, false),
        );
        return;
      }
      const { entry } = item;
      run(
        message,
        () => removeEntry.mutate(entry.id),
        () => saveEntry.mutate(entry),
      );
    },

    toggleDone(activity: PlannedActivity) {
      saveEntry.mutate({ ...activity, doneAt: activity.doneAt === null ? now() : null });
    },
  };
}
