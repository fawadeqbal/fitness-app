import type { MealEntry, WaterEntry } from '@fitness/core';
import { z } from 'zod';

const iso = (ms: number) => new Date(ms).toISOString();

/** `meal_logs` row. Postgres numerics arrive as numbers through PostgREST. */
export const mealLogRowSchema = z.object({
  id: z.uuid(),
  logged_at: z.iso.datetime({ offset: true }),
  meal_type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  food_id: z.string().min(1).nullable(),
  name: z.string().min(1).max(120),
  grams: z.number().nonnegative(),
  kcal: z.int().nonnegative(),
  protein_g: z.number().nonnegative(),
  carbs_g: z.number().nonnegative(),
  fat_g: z.number().nonnegative(),
});
export type MealLogRow = z.infer<typeof mealLogRowSchema>;

export const toMealLogRow = (entry: MealEntry): MealLogRow => ({
  id: entry.id,
  logged_at: iso(entry.loggedAt),
  meal_type: entry.mealType,
  food_id: entry.foodId,
  name: entry.name,
  grams: entry.grams,
  kcal: entry.nutrients.kcal,
  protein_g: entry.nutrients.proteinG,
  carbs_g: entry.nutrients.carbsG,
  fat_g: entry.nutrients.fatG,
});

export const parseMealLogRow = (input: unknown): MealEntry => {
  const row = mealLogRowSchema.parse(input);
  return {
    id: row.id,
    loggedAt: Date.parse(row.logged_at),
    mealType: row.meal_type,
    foodId: row.food_id,
    name: row.name,
    grams: row.grams,
    nutrients: { kcal: row.kcal, proteinG: row.protein_g, carbsG: row.carbs_g, fatG: row.fat_g },
  };
};

/** `water_logs` row. */
export const waterLogRowSchema = z.object({
  id: z.uuid(),
  logged_at: z.iso.datetime({ offset: true }),
  amount_ml: z.int().positive(),
});
export type WaterLogRow = z.infer<typeof waterLogRowSchema>;

export const toWaterLogRow = (entry: WaterEntry): WaterLogRow => ({
  id: entry.id,
  logged_at: iso(entry.loggedAt),
  amount_ml: entry.amountMl,
});

export const parseWaterLogRow = (input: unknown): WaterEntry => {
  const row = waterLogRowSchema.parse(input);
  return { id: row.id, loggedAt: Date.parse(row.logged_at), amountMl: row.amount_ml };
};
