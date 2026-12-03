import {
  parseMealLogRow,
  parseNutritionGoalsRow,
  parseWaterLogRow,
  toMealLogRow,
  toNutritionGoalsRow,
  toWaterLogRow,
  type GoalSettings,
} from '@fitness/api';
import type { MealEntry, WaterEntry } from '@fitness/core';

import type { KeyValueStore } from '@/lib/key-value-store';
import { createOfflineCollection, type OfflineCollection } from '@/lib/offline-collection';
import type { TableGateway } from '@/lib/table-gateway';

interface Dependencies {
  store: KeyValueStore;
  gateway: TableGateway;
  clock: () => number;
}

export type MealCollection = OfflineCollection<MealEntry>;
export type WaterCollection = OfflineCollection<WaterEntry>;
export type GoalCollection = OfflineCollection<GoalSettings>;

export const createMealCollection = (deps: Dependencies): MealCollection =>
  createOfflineCollection({
    ...deps,
    table: 'meal_logs',
    toRow: toMealLogRow,
    parseRow: parseMealLogRow,
  });

export const createWaterCollection = (deps: Dependencies): WaterCollection =>
  createOfflineCollection({
    ...deps,
    table: 'water_logs',
    toRow: toWaterLogRow,
    parseRow: parseWaterLogRow,
  });

/** One row per person, keyed by their user id. */
export const createGoalCollection = (deps: Dependencies): GoalCollection =>
  createOfflineCollection({
    ...deps,
    table: 'nutrition_goals',
    toRow: toNutritionGoalsRow,
    parseRow: parseNutritionGoalsRow,
  });
