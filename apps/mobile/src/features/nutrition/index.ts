export {
  createGoalCollection,
  createMealCollection,
  createWaterCollection,
  type GoalCollection,
  type MealCollection,
  type WaterCollection,
} from './api/collections';
export { createLocalFoodRepository, type FoodRepository } from './api/food-repository';
export { FOOD_CATALOGUE } from './api/food-catalogue';
export {
  useAllMeals,
  useAllWater,
  useDayIntake,
  useMealsOn,
  useNutritionGoals,
  useSaveGoals,
} from './hooks/use-nutrition';
export { EatScreen } from './screens/eat-screen';
export { LogFoodScreen } from './screens/log-food-screen';
export { GoalsScreen } from './screens/goals-screen';
export { NutritionTotals, type NutritionTotalsProps } from './components/nutrition-totals';
