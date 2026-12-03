import type { ActivityLevel, NutritionGoals, Sex, WeightEntry, WeightGoal } from '@fitness/core';
import { z } from 'zod';

/** `weight_logs` row (kg). */
export const weightLogRowSchema = z.object({
  id: z.uuid(),
  measured_at: z.iso.datetime({ offset: true }),
  weight_kg: z.number().positive(),
});
export type WeightLogRow = z.infer<typeof weightLogRowSchema>;

export const toWeightLogRow = (entry: WeightEntry): WeightLogRow => ({
  id: entry.id,
  measured_at: new Date(entry.measuredAt).toISOString(),
  weight_kg: entry.weightKg,
});

export const parseWeightLogRow = (input: unknown): WeightEntry => {
  const row = weightLogRowSchema.parse(input);
  return { id: row.id, measuredAt: Date.parse(row.measured_at), weightKg: row.weight_kg };
};

/** The person's goals plus the optional answers they were calculated from. */
export interface GoalSettings {
  /** The owner's user id: one row per person. */
  readonly id: string;
  readonly goals: NutritionGoals;
  readonly profile: {
    readonly sex: Sex | null;
    readonly ageYears: number | null;
    readonly heightCm: number | null;
    readonly activity: ActivityLevel | null;
    readonly goal: WeightGoal | null;
  };
}

/** `nutrition_goals` row. */
export const nutritionGoalsRowSchema = z.object({
  /** The owner's user id (a UUID on the server; 'local' in device-only mode). */
  id: z.string().min(1),
  kcal: z.int().positive(),
  protein_g: z.int().nonnegative(),
  carbs_g: z.int().nonnegative(),
  fat_g: z.int().nonnegative(),
  water_ml: z.int().positive(),
  sex: z.enum(['female', 'male']).nullable(),
  age_years: z.int().nullable(),
  height_cm: z.int().nullable(),
  activity: z.enum(['sedentary', 'light', 'moderate', 'active', 'veryActive']).nullable(),
  goal: z.enum(['lose', 'maintain', 'gain']).nullable(),
});
export type NutritionGoalsRow = z.infer<typeof nutritionGoalsRowSchema>;

export const toNutritionGoalsRow = ({ id, goals, profile }: GoalSettings): NutritionGoalsRow => ({
  id,
  kcal: goals.kcal,
  protein_g: goals.proteinG,
  carbs_g: goals.carbsG,
  fat_g: goals.fatG,
  water_ml: goals.waterMl,
  sex: profile.sex,
  age_years: profile.ageYears,
  height_cm: profile.heightCm,
  activity: profile.activity,
  goal: profile.goal,
});

export const parseNutritionGoalsRow = (input: unknown): GoalSettings => {
  const row = nutritionGoalsRowSchema.parse(input);
  return {
    id: row.id,
    goals: {
      kcal: row.kcal,
      proteinG: row.protein_g,
      carbsG: row.carbs_g,
      fatG: row.fat_g,
      waterMl: row.water_ml,
    },
    profile: {
      sex: row.sex,
      ageYears: row.age_years,
      heightCm: row.height_cm,
      activity: row.activity,
      goal: row.goal,
    },
  };
};

export interface ChallengeJoin {
  readonly id: string;
  readonly challengeId: string;
  readonly joinedAt: number;
}

/** `challenge_joins` row. */
export const challengeJoinRowSchema = z.object({
  id: z.uuid(),
  challenge_id: z.uuid(),
  joined_at: z.iso.datetime({ offset: true }),
});
export type ChallengeJoinRow = z.infer<typeof challengeJoinRowSchema>;

export const toChallengeJoinRow = (join: ChallengeJoin): ChallengeJoinRow => ({
  id: join.id,
  challenge_id: join.challengeId,
  joined_at: new Date(join.joinedAt).toISOString(),
});

export const parseChallengeJoinRow = (input: unknown): ChallengeJoin => {
  const row = challengeJoinRowSchema.parse(input);
  return { id: row.id, challengeId: row.challenge_id, joinedAt: Date.parse(row.joined_at) };
};
