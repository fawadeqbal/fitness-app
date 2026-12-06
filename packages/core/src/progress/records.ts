import type { LoggedSet, SetKind } from '../workout/types';

export interface BestSet {
  readonly exerciseId: string;
  readonly kind: SetKind;
  /** Reps, or seconds for a timed set. */
  readonly value: number;
  readonly weightKg: number | null;
  readonly achievedAt: number;
}

/** Heavier wins; at equal weight (or bodyweight), more reps or seconds win; ties keep the first. */
export type Effort = Pick<BestSet, 'value' | 'weightKg'>;

export const isBetter = (candidate: Effort, best: Effort): boolean => {
  const candidateKg = candidate.weightKg ?? 0;
  const bestKg = best.weightKg ?? 0;
  if (candidateKg !== bestKg) return candidateKg > bestKg;
  return candidate.value > best.value;
};

/** The best set ever for each exercise, newest records first. */
export const bestSets = (sets: readonly LoggedSet[]): BestSet[] => {
  const best = new Map<string, BestSet>();
  const sorted = [...sets].sort((a, b) => a.completedAt - b.completedAt);
  for (const set of sorted) {
    const current = best.get(set.exerciseId);
    if (current && !isBetter(set, current)) continue;
    best.set(set.exerciseId, {
      exerciseId: set.exerciseId,
      kind: set.kind,
      value: set.value,
      weightKg: set.weightKg,
      achievedAt: set.completedAt,
    });
  }
  return [...best.values()].sort((a, b) => b.achievedAt - a.achievedAt);
};

/**
 * Exercises where this session beat every earlier set: the "New PR" moments on the finish screen.
 * An exercise done for the first time is not a record (nothing to beat yet).
 */
export const sessionRecords = (
  sessionSets: readonly LoggedSet[],
  earlierSets: readonly LoggedSet[],
): BestSet[] => {
  const before = new Map(bestSets(earlierSets).map((best) => [best.exerciseId, best]));
  return bestSets(sessionSets).filter((best) => {
    const previous = before.get(best.exerciseId);
    if (!previous) return false;
    return isBetter(best, previous);
  });
};
