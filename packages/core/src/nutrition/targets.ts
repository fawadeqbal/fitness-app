import type { Nutrients } from './types';

export type Sex = 'female' | 'male';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type WeightGoal = 'lose' | 'maintain' | 'gain';

export interface BodyProfile {
  readonly sex: Sex;
  readonly ageYears: number;
  readonly heightCm: number;
  readonly weightKg: number;
  readonly activity: ActivityLevel;
  readonly goal: WeightGoal;
}

export const ACTIVITY_LEVELS: readonly ActivityLevel[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'veryActive',
];
export const WEIGHT_GOALS: readonly WeightGoal[] = ['lose', 'maintain', 'gain'];

/** Standard TDEE multipliers for the Mifflin-St Jeor BMR. */
export const ACTIVITY_FACTOR: Readonly<Record<ActivityLevel, number>> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

/** A gentle deficit or surplus: about 0.5 kg a week down, or slow lean gain. */
export const GOAL_ADJUSTMENT_KCAL: Readonly<Record<WeightGoal, number>> = {
  lose: -500,
  maintain: 0,
  gain: 300,
};

/**
 * Safety floors (rulebook: guardrails in code, not in prompts). Targets never go below these
 * without a professional's guidance, whatever the inputs or the AI coach propose.
 */
export const CALORIE_FLOOR_KCAL: Readonly<Record<Sex, number>> = { female: 1200, male: 1500 };
/** Under 18s get no deficit: growing bodies need maintenance energy. */
export const ADULT_AGE_YEARS = 18;

export const PROFILE_LIMITS = {
  ageYears: { min: 13, max: 100 },
  heightCm: { min: 120, max: 230 },
  weightKg: { min: 30, max: 300 },
} as const;

const MIFFLIN = { weight: 10, height: 6.25, age: 5, male: 5, female: -161 } as const;
const KCAL_ROUNDING = 10;

export const bmrKcal = (profile: BodyProfile): number =>
  MIFFLIN.weight * profile.weightKg +
  MIFFLIN.height * profile.heightCm -
  MIFFLIN.age * profile.ageYears +
  MIFFLIN[profile.sex];

export interface CalorieTarget {
  readonly kcal: number;
  /** True when the floor raised the target: the UI says so in kind words. */
  readonly isFloored: boolean;
  /** True when a minor asked to lose weight and got maintenance instead. */
  readonly isDeficitBlocked: boolean;
}

export const isValidProfile = (profile: BodyProfile): boolean =>
  (Object.keys(PROFILE_LIMITS) as (keyof typeof PROFILE_LIMITS)[]).every((key) => {
    const value = profile[key];
    return (
      Number.isFinite(value) && value >= PROFILE_LIMITS[key].min && value <= PROFILE_LIMITS[key].max
    );
  });

export const calorieTarget = (profile: BodyProfile): CalorieTarget => {
  const isDeficitBlocked = profile.goal === 'lose' && profile.ageYears < ADULT_AGE_YEARS;
  const goal: WeightGoal = isDeficitBlocked ? 'maintain' : profile.goal;
  const tdee = bmrKcal(profile) * ACTIVITY_FACTOR[profile.activity];
  const raw = Math.round((tdee + GOAL_ADJUSTMENT_KCAL[goal]) / KCAL_ROUNDING) * KCAL_ROUNDING;
  const floor = CALORIE_FLOOR_KCAL[profile.sex];
  return { kcal: Math.max(raw, floor), isFloored: raw < floor, isDeficitBlocked };
};

const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const;
const PROTEIN_G_PER_KG = 1.6;
const FAT_SHARE = 0.3;
const MAX_PROTEIN_SHARE = 0.35;

/** Protein from body weight (capped), fat at 30% of energy, carbs fill the rest. */
export const macroTargets = (kcal: number, weightKg: number): Nutrients => {
  const proteinG = Math.round(
    Math.min(PROTEIN_G_PER_KG * weightKg, (kcal * MAX_PROTEIN_SHARE) / KCAL_PER_G.protein),
  );
  const fatG = Math.round((kcal * FAT_SHARE) / KCAL_PER_G.fat);
  const carbsKcal = kcal - proteinG * KCAL_PER_G.protein - fatG * KCAL_PER_G.fat;
  return { kcal, proteinG, carbsG: Math.max(0, Math.round(carbsKcal / KCAL_PER_G.carbs)), fatG };
};

const WATER_ML_PER_KG = 35;
const WATER_STEP_ML = 250;
const WATER_MIN_ML = 1500;
const WATER_MAX_ML = 4000;

/** About 35 ml per kg, rounded to a glass, kept within a safe everyday range. */
export const waterTargetMl = (weightKg: number): number => {
  const glasses = Math.round((weightKg * WATER_ML_PER_KG) / WATER_STEP_ML) * WATER_STEP_ML;
  return Math.min(WATER_MAX_ML, Math.max(WATER_MIN_ML, glasses));
};

export interface NutritionGoals {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
  readonly waterMl: number;
}

export const DEFAULT_NUTRITION_GOALS: NutritionGoals = {
  kcal: 2000,
  proteinG: 100,
  carbsG: 225,
  fatG: 67,
  waterMl: 2500,
};

/** Everything the goals screen shows, from one profile. */
export const goalsForProfile = (profile: BodyProfile): NutritionGoals & CalorieTarget => {
  const target = calorieTarget(profile);
  const macros = macroTargets(target.kcal, profile.weightKg);
  return { ...target, ...macros, waterMl: waterTargetMl(profile.weightKg) };
};
