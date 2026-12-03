import type { GoalSettings } from '@fitness/api';
import {
  DEFAULT_NUTRITION_GOALS,
  MS_PER_DAY,
  totalForEntries,
  totalWaterMl,
  type Locale,
  type MealEntry,
  type NutritionGoals,
  type WaterEntry,
} from '@fitness/core';
import { useQuery } from '@tanstack/react-query';

import { useSyncNow } from '@/features/workout-player';
import { useCollectionQuery, useCollectionRemove, useCollectionSave } from '@/lib/collection-hooks';
import { useRepositories } from '@/providers/repositories';

import { nutritionKeys } from './nutrition-keys';

const onDay =
  <T extends { loggedAt: number }>(dayStart: number) =>
  (items: readonly T[]): T[] =>
    items
      .filter((item) => item.loggedAt >= dayStart && item.loggedAt < dayStart + MS_PER_DAY)
      .sort((a, b) => a.loggedAt - b.loggedAt);

export function useAllMeals() {
  const { meals } = useRepositories();
  return useCollectionQuery(nutritionKeys.meals(), meals);
}

export function useMealsOn(dayStart: number) {
  const { meals } = useRepositories();
  return useCollectionQuery(nutritionKeys.meals(), meals, onDay<MealEntry>(dayStart));
}

export function useAllWater() {
  const { water } = useRepositories();
  return useCollectionQuery(nutritionKeys.water(), water);
}

export function useWaterOn(dayStart: number) {
  const { water } = useRepositories();
  return useCollectionQuery(nutritionKeys.water(), water, onDay<WaterEntry>(dayStart));
}

/** The person's saved goals, or the starter defaults until they set their own. */
export function useNutritionGoals() {
  const { goals } = useRepositories();
  return useCollectionQuery(
    nutritionKeys.goals(),
    goals,
    (items): { goals: NutritionGoals; settings: GoalSettings | null } => {
      const settings = items[0] ?? null;
      return { goals: settings?.goals ?? DEFAULT_NUTRITION_GOALS, settings };
    },
  );
}

/** Today's eaten kcal and drunk ml, for the Today rings. */
export function useDayIntake(dayStart: number) {
  const { data: meals = [] } = useMealsOn(dayStart);
  const { data: water = [] } = useWaterOn(dayStart);
  return { eatKcal: totalForEntries(meals).kcal, drinkMl: totalWaterMl(water) };
}

export function useSaveMeal() {
  const { meals } = useRepositories();
  return useCollectionSave(nutritionKeys.meals(), meals, useSyncNow());
}

export function useRemoveMeal() {
  const { meals } = useRepositories();
  return useCollectionRemove(nutritionKeys.meals(), meals, useSyncNow());
}

export function useSaveWater() {
  const { water } = useRepositories();
  return useCollectionSave(nutritionKeys.water(), water, useSyncNow());
}

export function useRemoveWater() {
  const { water } = useRepositories();
  return useCollectionRemove(nutritionKeys.water(), water, useSyncNow());
}

export function useSaveGoals() {
  const { goals } = useRepositories();
  return useCollectionSave(nutritionKeys.goals(), goals, useSyncNow());
}

export function useFoodSearch(query: string, locale: Locale) {
  const { foods } = useRepositories();
  return useQuery({
    queryKey: nutritionKeys.foods(query, locale),
    queryFn: () => foods.search(query, locale),
    networkMode: 'always',
  });
}

export function useFood(foodId: string | undefined) {
  const { foods } = useRepositories();
  return useQuery({
    queryKey: nutritionKeys.food(foodId ?? ''),
    queryFn: () => foods.getById(foodId ?? ''),
    enabled: foodId !== undefined,
    networkMode: 'always',
  });
}
