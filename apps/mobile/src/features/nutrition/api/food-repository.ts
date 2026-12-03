import type { Food, Locale } from '@fitness/core';

import { FOOD_CATALOGUE } from './food-catalogue';

export interface FoodRepository {
  /** Foods whose name (in any language) contains the query; all foods for an empty query. */
  search(query: string, locale: Locale): Promise<readonly Food[]>;
  getById(foodId: string): Promise<Food | null>;
}

export function createLocalFoodRepository(foods: readonly Food[] = FOOD_CATALOGUE): FoodRepository {
  return {
    async search(query, locale) {
      const needle = query.trim().toLocaleLowerCase();
      return foods
        .filter(
          (food) =>
            needle === '' ||
            Object.values(food.name).some((name) => name.toLocaleLowerCase().includes(needle)),
        )
        .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
    },
    async getById(foodId) {
      return foods.find((food) => food.id === foodId) ?? null;
    },
  };
}
