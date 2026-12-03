import type { Database } from '../database.types';
import {
  parseChallengeJoinRow,
  parseNutritionGoalsRow,
  parseWeightLogRow,
  toChallengeJoinRow,
  toNutritionGoalsRow,
  toWeightLogRow,
  type GoalSettings,
} from '../body-logs';
import { parseMealLogRow, parseWaterLogRow, toMealLogRow, toWaterLogRow } from '../meal-log';

const ID = '3f1c2b9e-6a7d-4f3e-9c1a-2b4d6e8f0a1b';
const AT = Date.parse('2026-12-03T06:00:00.000Z');
type Insert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

describe('row mappers', () => {
  it('round-trips a meal and accepts Postgres offsets', () => {
    const meal = {
      id: ID,
      loggedAt: AT,
      mealType: 'lunch' as const,
      foodId: 'biryani',
      name: 'Chicken biryani',
      grams: 280,
      nutrients: { kcal: 462, proteinG: 25.2, carbsG: 56, fatG: 15.4 },
    };
    const row: Insert<'meal_logs'> = toMealLogRow(meal);
    expect(parseMealLogRow(row)).toEqual(meal);
    expect(parseMealLogRow({ ...row, logged_at: '2026-12-03T06:00:00+00:00' }).loggedAt).toBe(AT);
    expect(() => parseMealLogRow({ ...row, kcal: -1 })).toThrow();
  });

  it('round-trips water, weight and challenge joins', () => {
    const water = { id: ID, loggedAt: AT, amountMl: 250 };
    const waterRow: Insert<'water_logs'> = toWaterLogRow(water);
    expect(parseWaterLogRow(waterRow)).toEqual(water);
    const weight = { id: ID, measuredAt: AT, weightKg: 80.4 };
    const weightRow: Insert<'weight_logs'> = toWeightLogRow(weight);
    expect(parseWeightLogRow(weightRow)).toEqual(weight);
    const join = { id: ID, challengeId: ID, joinedAt: AT };
    const joinRow: Insert<'challenge_joins'> = toChallengeJoinRow(join);
    expect(parseChallengeJoinRow(joinRow)).toEqual(join);
  });

  it('round-trips goal settings', () => {
    const settings: GoalSettings = {
      id: ID,
      goals: { kcal: 2210, proteinG: 128, carbsG: 258, fatG: 74, waterMl: 2750 },
      profile: { sex: 'male', ageYears: 30, heightCm: 175, activity: 'moderate', goal: 'lose' },
    };
    const row: Insert<'nutrition_goals'> = toNutritionGoalsRow(settings);
    expect(parseNutritionGoalsRow(row)).toEqual(settings);
  });
});
