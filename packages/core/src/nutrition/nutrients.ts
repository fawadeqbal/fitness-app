import { MEAL_TYPES, ZERO_NUTRIENTS, type MealEntry, type MealType, type Nutrients } from './types';

const GRAMS_BASE = 100;
const ONE_DECIMAL = 10;

const round1 = (value: number): number => Math.round(value * ONE_DECIMAL) / ONE_DECIMAL;

/** Nutrients for a portion of a food whose values are given per 100 g. kcal are whole numbers. */
export const nutrientsForPortion = (per100g: Nutrients, grams: number): Nutrients => {
  const share = Math.max(0, grams) / GRAMS_BASE;
  return {
    kcal: Math.round(per100g.kcal * share),
    proteinG: round1(per100g.proteinG * share),
    carbsG: round1(per100g.carbsG * share),
    fatG: round1(per100g.fatG * share),
  };
};

export const sumNutrients = (items: readonly Nutrients[]): Nutrients =>
  items.reduce<Nutrients>(
    (sum, item) => ({
      kcal: sum.kcal + item.kcal,
      proteinG: round1(sum.proteinG + item.proteinG),
      carbsG: round1(sum.carbsG + item.carbsG),
      fatG: round1(sum.fatG + item.fatG),
    }),
    ZERO_NUTRIENTS,
  );

export const totalForEntries = (entries: readonly MealEntry[]): Nutrients =>
  sumNutrients(entries.map((entry) => entry.nutrients));

export interface MealGroup {
  readonly mealType: MealType;
  readonly entries: readonly MealEntry[];
  readonly total: Nutrients;
}

/** Breakfast, lunch, dinner, snack, in that order; empty meals are left out. */
export const groupByMeal = (entries: readonly MealEntry[]): MealGroup[] =>
  MEAL_TYPES.map((mealType) => {
    const inMeal = entries
      .filter((entry) => entry.mealType === mealType)
      .sort((a, b) => a.loggedAt - b.loggedAt);
    return { mealType, entries: inMeal, total: totalForEntries(inMeal) };
  }).filter((group) => group.entries.length > 0);

const BREAKFAST_UNTIL_HOUR = 11;
const LUNCH_UNTIL_HOUR = 16;
const SNACK_UNTIL_HOUR = 18;
const DINNER_UNTIL_HOUR = 22;

/** A sensible default meal for the local hour (0-23); the person can always change it. */
export const mealTypeForHour = (hour: number): MealType => {
  if (hour < BREAKFAST_UNTIL_HOUR) return 'breakfast';
  if (hour < LUNCH_UNTIL_HOUR) return 'lunch';
  if (hour < SNACK_UNTIL_HOUR) return 'snack';
  if (hour < DINNER_UNTIL_HOUR) return 'dinner';
  return 'snack';
};

export const totalWaterMl = (entries: readonly { amountMl: number }[]): number =>
  entries.reduce((sum, entry) => sum + entry.amountMl, 0);
