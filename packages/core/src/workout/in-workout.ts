import { bestSets, isBetter, type Effort } from '../progress/records';
import type { Exercise, LoggedSet, PlannedExercise, WorkoutPlan } from './types';

/** One line of the set table: done, a personal best, the one to do now, or still to come. */
export type SetRowState = 'done' | 'best' | 'current' | 'next';

export interface SetRow {
  readonly setNumber: number;
  /** The same set number in the last session that did this exercise, if any. */
  readonly previous: Effort | null;
  /** What was logged today, once done. */
  readonly done: Effort | null;
  readonly state: SetRowState;
}

/** The sets of the latest earlier session that did `exerciseId`, by set number. */
const lastSessionSets = (exerciseId: string, earlier: readonly LoggedSet[]) => {
  const mine = earlier.filter((set) => set.exerciseId === exerciseId);
  const latest = mine.reduce<LoggedSet | null>(
    (last, set) => (last === null || set.completedAt > last.completedAt ? set : last),
    null,
  );
  if (!latest) return new Map<number, Effort>();
  return new Map(
    mine
      .filter((set) => set.sessionId === latest.sessionId)
      .map((set) => [set.setNumber, { value: set.value, weightKg: set.weightKg }]),
  );
};

/**
 * The set table for the exercise under the cursor. A logged set is a personal best only when
 * it beats every earlier set of the exercise; a first-ever attempt is not (nothing to beat).
 */
export const setTableRows = (
  item: PlannedExercise,
  currentSet: number,
  logged: readonly LoggedSet[],
  earlier: readonly LoggedSet[],
): SetRow[] => {
  const previous = lastSessionSets(item.exercise.id, earlier);
  const bestBefore = bestSets(earlier.filter((set) => set.exerciseId === item.exercise.id))[0];
  return Array.from({ length: item.sets }, (_, index) => {
    const setNumber = index + 1;
    const set = logged[index];
    const done = set ? { value: set.value, weightKg: set.weightKg } : null;
    const state: SetRowState = done
      ? bestBefore && isBetter(done, bestBefore)
        ? 'best'
        : 'done'
      : setNumber === currentSet
        ? 'current'
        : 'next';
    return { setNumber, previous: previous.get(setNumber) ?? null, done, state };
  });
};

/**
 * The plan with one exercise swapped for another (machine taken, it hurts, no kit). Sets, reps
 * and rest stay; the target weight is dropped for a bodyweight swap.
 */
export const swapPlannedExercise = (
  plan: WorkoutPlan,
  exerciseIndex: number,
  exercise: Exercise,
): WorkoutPlan => ({
  ...plan,
  items: plan.items.map((item, index) =>
    index === exerciseIndex
      ? {
          ...item,
          exercise,
          targetWeightKg: exercise.equipment === 'none' ? null : item.targetWeightKg,
        }
      : item,
  ),
});
