import type { LocalizedText } from '../workout/types';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

/** Energy and macros. Grams for macros, kcal for energy (units in names, metric only). */
export interface Nutrients {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

/** A catalogue food. Values are per 100 g so any portion can be computed. */
export interface Food {
  readonly id: string;
  readonly name: LocalizedText;
  readonly per100g: Nutrients;
  /** A typical serving, used as the starting portion. */
  readonly servingG: number;
}

/** One logged food. `id` is a client UUID, so offline sync is idempotent. */
export interface MealEntry {
  readonly id: string;
  /** Epoch ms. */
  readonly loggedAt: number;
  readonly mealType: MealType;
  /** null for a quick custom entry. */
  readonly foodId: string | null;
  /** Snapshot of the name at logging time, so history never changes under the person. */
  readonly name: string;
  readonly grams: number;
  readonly nutrients: Nutrients;
}

export interface WaterEntry {
  readonly id: string;
  readonly loggedAt: number;
  readonly amountMl: number;
}

export const ZERO_NUTRIENTS: Nutrients = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
