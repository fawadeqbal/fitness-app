import {
  groupByMeal,
  mealTypeForHour,
  nutrientsForPortion,
  sumNutrients,
  totalWaterMl,
} from '../nutrition/nutrients';
import {
  bmrKcal,
  calorieTarget,
  goalsForProfile,
  isValidProfile,
  macroTargets,
  waterTargetMl,
  type BodyProfile,
} from '../nutrition/targets';
import type { MealEntry } from '../nutrition/types';

const per100g = { kcal: 165, proteinG: 9, carbsG: 20, fatG: 5.5 };

const entry = (
  id: string,
  mealType: MealEntry['mealType'],
  loggedAt: number,
  kcal: number,
): MealEntry => ({
  id,
  loggedAt,
  mealType,
  foodId: null,
  name: id,
  grams: 100,
  nutrients: { kcal, proteinG: 1.25, carbsG: 2, fatG: 0.5 },
});

describe('portions and totals', () => {
  it('scales per-100 g values to a portion, rounding kcal to whole numbers', () => {
    expect(nutrientsForPortion(per100g, 280)).toEqual({
      kcal: 462,
      proteinG: 25.2,
      carbsG: 56,
      fatG: 15.4,
    });
    expect(nutrientsForPortion(per100g, -10)).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  });

  it('sums nutrients without floating-point noise', () => {
    expect(sumNutrients([])).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
    const tenth = { kcal: 1, proteinG: 0.1, carbsG: 0.2, fatG: 0.7 };
    expect(sumNutrients([tenth, tenth, tenth])).toEqual({
      kcal: 3,
      proteinG: 0.3,
      carbsG: 0.6,
      fatG: 2.1,
    });
  });

  it('groups by meal in day order, sorted by time, skipping empty meals', () => {
    const groups = groupByMeal([
      entry('late-dinner', 'dinner', 30, 500),
      entry('lunch', 'lunch', 10, 300),
      entry('early-dinner', 'dinner', 20, 200),
    ]);
    expect(groups.map((group) => group.mealType)).toEqual(['lunch', 'dinner']);
    expect(groups[1]?.entries.map((e) => e.id)).toEqual(['early-dinner', 'late-dinner']);
    expect(groups[1]?.total.kcal).toBe(700);
  });

  it('suggests a meal from the hour', () => {
    expect([7, 12, 17, 19, 23].map(mealTypeForHour)).toEqual([
      'breakfast',
      'lunch',
      'snack',
      'dinner',
      'snack',
    ]);
  });

  it('adds up water', () => {
    expect(totalWaterMl([{ amountMl: 250 }, { amountMl: 500 }])).toBe(750);
  });
});

describe('targets with safety floors', () => {
  const omar: BodyProfile = {
    sex: 'male',
    ageYears: 30,
    heightCm: 175,
    weightKg: 80,
    activity: 'moderate',
    goal: 'lose',
  };

  it('uses Mifflin-St Jeor for BMR', () => {
    expect(bmrKcal(omar)).toBe(1748.75);
    expect(bmrKcal({ ...omar, sex: 'female' })).toBe(1582.75);
  });

  it('applies activity and a gentle deficit or surplus', () => {
    expect(calorieTarget(omar)).toEqual({ kcal: 2210, isFloored: false, isDeficitBlocked: false });
    expect(calorieTarget({ ...omar, goal: 'maintain' }).kcal).toBe(2710);
    expect(calorieTarget({ ...omar, goal: 'gain' }).kcal).toBe(3010);
  });

  it('never goes below the floor for the person', () => {
    const small: BodyProfile = {
      sex: 'female',
      ageYears: 60,
      heightCm: 150,
      weightKg: 45,
      activity: 'sedentary',
      goal: 'lose',
    };
    expect(calorieTarget(small)).toEqual({ kcal: 1200, isFloored: true, isDeficitBlocked: false });
  });

  it('gives under-18s maintenance instead of a deficit', () => {
    const teen = { ...omar, ageYears: 16 };
    const target = calorieTarget(teen);
    expect(target.isDeficitBlocked).toBe(true);
    expect(target.kcal).toBe(calorieTarget({ ...teen, goal: 'maintain' }).kcal);
  });

  it('splits macros: protein by body weight (capped), 30% fat, carbs fill the rest', () => {
    expect(macroTargets(2210, 80)).toEqual({ kcal: 2210, proteinG: 128, carbsG: 258, fatG: 74 });
    // Very heavy and low energy: protein capped at 35% of kcal.
    expect(macroTargets(1500, 200).proteinG).toBe(131);
    expect(macroTargets(0, 80).carbsG).toBe(0);
  });

  it('suggests water by body weight within a safe range', () => {
    expect(waterTargetMl(80)).toBe(2750);
    expect(waterTargetMl(30)).toBe(1500);
    expect(waterTargetMl(200)).toBe(4000);
  });

  it('validates profile ranges', () => {
    expect(isValidProfile(omar)).toBe(true);
    expect(isValidProfile({ ...omar, ageYears: 8 })).toBe(false);
    expect(isValidProfile({ ...omar, heightCm: Number.NaN })).toBe(false);
  });

  it('builds every goal from one profile', () => {
    expect(goalsForProfile(omar)).toMatchObject({
      kcal: 2210,
      proteinG: 128,
      waterMl: 2750,
      isFloored: false,
    });
  });
});
