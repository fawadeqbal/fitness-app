import {
  addMove,
  defaultMove,
  type AgendaDay,
  type LibraryExercise,
  type PlannedWorkout,
} from '@fitness/core';
import { useMutation } from '@tanstack/react-query';

import { newWorkout, useDetachPlan, useSaveEntry } from '@/features/plan';

/** The workout a move joins on a day: one the person added, else none yet. */
export const workoutOn = (day: AgendaDay): PlannedWorkout | undefined =>
  day.entries.flatMap(({ entry }) => (entry.kind === 'workout' ? [entry] : []))[0];

/**
 * "Add to a workout" from the exercise guide: the move joins the day's own workout, or a copy of
 * the generated one (so the plan stays editable), or starts a new workout. Returns its id.
 */
export function useAddToDay() {
  const detach = useDetachPlan();
  const saveEntry = useSaveEntry();
  return useMutation({
    mutationFn: async ({ exercise, day }: { exercise: LibraryExercise; day: AgendaDay }) => {
      const own = workoutOn(day);
      const target =
        own ??
        (day.plan
          ? await detach.mutateAsync({ plan: day.plan, day: day.day, toDay: day.day })
          : newWorkout(day.day));
      await saveEntry.mutateAsync(addMove(target, defaultMove(exercise.id, exercise.setKind)));
      return target.id;
    },
  });
}
