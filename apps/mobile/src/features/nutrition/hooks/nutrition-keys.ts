/** Query key factory for nutrition (rulebook: no inline key arrays). */
export const nutritionKeys = {
  all: ['nutrition'] as const,
  meals: () => [...nutritionKeys.all, 'meals'] as const,
  water: () => [...nutritionKeys.all, 'water'] as const,
  goals: () => [...nutritionKeys.all, 'goals'] as const,
  foods: (query: string, locale: string) => [...nutritionKeys.all, 'foods', locale, query] as const,
  food: (foodId: string) => [...nutritionKeys.all, 'food', foodId] as const,
};
