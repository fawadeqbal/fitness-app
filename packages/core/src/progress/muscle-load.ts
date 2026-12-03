import type { LoggedSet, MuscleId } from '../workout/types';

/** 0 = not trained this week, 4 = most trained. Matches the `heat` colour tokens. */
export type HeatLevel = 0 | 1 | 2 | 3 | 4;

const SECONDARY_SHARE = 0.5;
/** Weekly hard sets per muscle at which each heat level starts (beginner-friendly volumes). */
const LEVEL_FROM_SETS = [
  [10, 4],
  [6, 3],
  [3, 2],
] as const;

export const heatLevel = (weightedSets: number): HeatLevel => {
  if (weightedSets <= 0) return 0;
  for (const [sets, level] of LEVEL_FROM_SETS) if (weightedSets >= sets) return level;
  return 1;
};

interface MuscleTargets {
  readonly primaryMuscles: readonly MuscleId[];
  readonly secondaryMuscles: readonly MuscleId[];
}

/** Weighted set count per muscle: a set counts fully for its primary muscles, half for helpers. */
export const muscleSetCounts = (
  sets: readonly LoggedSet[],
  exerciseById: (exerciseId: string) => MuscleTargets | undefined,
): Partial<Record<MuscleId, number>> => {
  const counts: Partial<Record<MuscleId, number>> = {};
  const add = (muscle: MuscleId, amount: number) => {
    counts[muscle] = (counts[muscle] ?? 0) + amount;
  };
  for (const set of sets) {
    const exercise = exerciseById(set.exerciseId);
    if (!exercise) continue;
    exercise.primaryMuscles.forEach((muscle) => add(muscle, 1));
    exercise.secondaryMuscles.forEach((muscle) => add(muscle, SECONDARY_SHARE));
  }
  return counts;
};

export const muscleHeat = (
  sets: readonly LoggedSet[],
  exerciseById: (exerciseId: string) => MuscleTargets | undefined,
): Partial<Record<MuscleId, HeatLevel>> =>
  Object.fromEntries(
    Object.entries(muscleSetCounts(sets, exerciseById)).map(([muscle, count]) => [
      muscle,
      heatLevel(count),
    ]),
  );
