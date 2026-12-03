import type { LoggedSet } from './types';

const MS_PER_MIN = 60_000;

/** Total weight moved (kg x reps). Bodyweight and timed sets add nothing. */
export const totalVolumeKg = (sets: readonly LoggedSet[]): number =>
  sets.reduce(
    (sum, set) => (set.kind === 'reps' && set.weightKg ? sum + set.weightKg * set.value : sum),
    0,
  );

/** Whole minutes, at least 1 so a quick session never reads as "0 min". */
export const durationMin = (startedAt: number, finishedAt: number): number =>
  Math.max(1, Math.round((finishedAt - startedAt) / MS_PER_MIN));

/**
 * Exercises where the heaviest set today beats the best before it.
 * A first-ever attempt is not a PR: there is nothing to beat yet, and a fake PR on day one
 * would cheapen the real ones.
 */
export const findPersonalRecords = (
  sets: readonly LoggedSet[],
  previousBestKg: Readonly<Record<string, number>>,
): string[] => {
  const bestToday = new Map<string, number>();
  for (const set of sets) {
    if (set.kind !== 'reps' || set.weightKg === null) continue;
    bestToday.set(set.exerciseId, Math.max(bestToday.get(set.exerciseId) ?? 0, set.weightKg));
  }
  return [...bestToday]
    .filter(([exerciseId, kg]) => {
      const before = previousBestKg[exerciseId];
      return before !== undefined && kg > before;
    })
    .map(([exerciseId]) => exerciseId);
};
