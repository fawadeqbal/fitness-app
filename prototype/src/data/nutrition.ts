export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface MealItem {
  name: string;
  grams: number;
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
}

export interface Meal {
  id: string;
  type: MealType;
  time: string;
  items: MealItem[];
  viaPhoto?: boolean;
}

export const itemTotals = (i: MealItem) => ({
  kcal: Math.round((i.kcalPer100g * i.grams) / 100),
  protein: Math.round((i.proteinPer100g * i.grams) / 100),
  carbs: Math.round((i.carbsPer100g * i.grams) / 100),
  fat: Math.round((i.fatPer100g * i.grams) / 100),
});

export const mealTotals = (items: MealItem[]) =>
  items.map(itemTotals).reduce((a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });

export const START_MEALS: Meal[] = [
  {
    id: 'm1',
    type: 'Breakfast',
    time: '8:10 AM',
    items: [
      { name: 'Paratha (whole wheat)', grams: 80, kcalPer100g: 300, proteinPer100g: 7, carbsPer100g: 42, fatPer100g: 11 },
      { name: 'Omelette, 2 eggs', grams: 120, kcalPer100g: 154, proteinPer100g: 11, carbsPer100g: 1, fatPer100g: 12 },
      { name: 'Chai with milk', grams: 200, kcalPer100g: 40, proteinPer100g: 1.5, carbsPer100g: 5, fatPer100g: 1.5 },
    ],
  },
  {
    id: 'm2',
    type: 'Lunch',
    time: '1:30 PM',
    items: [
      { name: 'Daal chawal', grams: 300, kcalPer100g: 135, proteinPer100g: 5, carbsPer100g: 24, fatPer100g: 2.5 },
      { name: 'Kachumber salad', grams: 100, kcalPer100g: 25, proteinPer100g: 1, carbsPer100g: 5, fatPer100g: 0.2 },
    ],
  },
];

/** What the meal-photo AI "finds" in the sample plate. */
export const PHOTO_GUESS: MealItem[] = [
  { name: 'Chicken biryani', grams: 280, kcalPer100g: 165, proteinPer100g: 9, carbsPer100g: 20, fatPer100g: 5.5 },
  { name: 'Raita', grams: 100, kcalPer100g: 60, proteinPer100g: 3, carbsPer100g: 5, fatPer100g: 3 },
  { name: 'Shami kebab', grams: 60, kcalPer100g: 230, proteinPer100g: 14, carbsPer100g: 10, fatPer100g: 15 },
];

export const SEARCH_FOODS: MealItem[] = [
  { name: 'Banana', grams: 120, kcalPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 23, fatPer100g: 0.3 },
  { name: 'Greek yogurt', grams: 170, kcalPer100g: 59, proteinPer100g: 10, carbsPer100g: 3.6, fatPer100g: 0.4 },
  { name: 'Dates (khajoor), 3', grams: 24, kcalPer100g: 282, proteinPer100g: 2.5, carbsPer100g: 75, fatPer100g: 0.4 },
  { name: 'Roasted chana', grams: 40, kcalPer100g: 364, proteinPer100g: 19, carbsPer100g: 58, fatPer100g: 6 },
];

export const GOALS = { kcal: 2050, protein: 120, carbs: 230, fat: 65, waterMl: 2500, steps: 8000, moveMin: 30 };
