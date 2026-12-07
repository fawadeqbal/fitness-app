import { exerciseSessions, type ExerciseSession } from '../progress/strength';
import { roundToStep, WEIGHT_STEP } from '../units/weight';
import { STEP_BY_KIND, type SetDraft } from './player-machine';
import type { LoggedSet, PlannedExercise } from './types';

/**
 * Progressive overload by double progression: hit every planned set at the target and the
 * next session adds a little; fall short and you repeat; fall short twice at the same weight
 * and the weight drops back so you can build up again.
 */
export type OverloadAction = 'addWeight' | 'addReps' | 'addTime' | 'repeat' | 'deload';

/** A deload takes about this share off the working weight. */
export const DELOAD_FACTOR = 0.9;

export interface OverloadSuggestion {
  readonly action: OverloadAction;
  /** What to put on the steppers for the first set. */
  readonly target: SetDraft;
  /** What the last session did: its working weight and lowest set at that weight. */
  readonly last: SetDraft & { readonly sets: number };
}

const sameWeight = (a: number | null, b: number | null) => (a ?? 0) === (b ?? 0);

/** The sets done at the session's top weight: the ones that tell whether the target was hit. */
const workingSets = (session: ExerciseSession): readonly LoggedSet[] =>
  session.sets.filter((set) => sameWeight(set.weightKg, session.topWeightKg));

const lowestValue = (sets: readonly LoggedSet[]) => Math.min(...sets.map((set) => set.value));

const hitTarget = (session: ExerciseSession, item: PlannedExercise): boolean => {
  const working = workingSets(session);
  return working.length >= item.sets && lowestValue(working) >= item.target;
};

const deloadKg = (weightKg: number): number => {
  const step = WEIGHT_STEP.kg;
  const lighter = roundToStep(weightKg * DELOAD_FACTOR, step);
  return Math.max(0, lighter < weightKg ? lighter : weightKg - step);
};

/**
 * What to aim for today on `item`, from the sets logged before this session. Null when the
 * exercise has never been done (there is nothing to build on yet). Pure: a proposal the user
 * accepts or ignores.
 */
export const suggestOverload = (
  item: PlannedExercise,
  earlier: readonly LoggedSet[],
): OverloadSuggestion | null => {
  const sessions = exerciseSessions(
    item.exercise.id,
    earlier.filter((set) => set.kind === item.kind),
  );
  const last = sessions.at(-1);
  if (!last) return null;
  const working = workingSets(last);
  const weightKg = last.topWeightKg;
  const lastLine = { value: lowestValue(working), weightKg, sets: working.length };
  const isHit = hitTarget(last, item);

  if (item.kind === 'timed') {
    return isHit
      ? {
          action: 'addTime',
          target: { value: lastLine.value + STEP_BY_KIND.timed, weightKg: null },
          last: lastLine,
        }
      : { action: 'repeat', target: { value: item.target, weightKg: null }, last: lastLine };
  }

  if (weightKg === null || weightKg <= 0) {
    return isHit
      ? {
          action: 'addReps',
          target: { value: lastLine.value + STEP_BY_KIND.reps, weightKg },
          last: lastLine,
        }
      : { action: 'repeat', target: { value: item.target, weightKg }, last: lastLine };
  }

  if (isHit) {
    return {
      action: 'addWeight',
      target: { value: item.target, weightKg: weightKg + WEIGHT_STEP.kg },
      last: lastLine,
    };
  }
  const before = sessions.at(-2);
  const isStalled =
    before !== undefined && sameWeight(before.topWeightKg, weightKg) && !hitTarget(before, item);
  return isStalled
    ? {
        action: 'deload',
        target: { value: item.target, weightKg: deloadKg(weightKg) },
        last: lastLine,
      }
    : { action: 'repeat', target: { value: item.target, weightKg }, last: lastLine };
};
