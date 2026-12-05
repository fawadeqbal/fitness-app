import {
  goalsForProfile,
  type ActivityLevel,
  type BodyProfile,
  type NutritionGoals,
  type Sex,
  type WeightGoal,
} from '../nutrition/targets';
import type { KitItem } from '../library/taxonomy';
import type { MuscleId } from '../workout/types';

export type FitnessGoal = 'loseFat' | 'buildMuscle' | 'getFit' | 'feelBetter' | 'event';
export type ExperienceLevel = 'new' | 'some' | 'regular';
export type TrainingPlace = 'home' | 'gym' | 'both';
/** Where one session happens: people who train in both places pick per day. */
export type TrainingSpot = 'home' | 'gym';
export type OwnedEquipment = 'none' | 'dumbbells' | 'bands' | 'pullUpBar' | 'bench' | 'gym';
export type Diet = 'none' | 'halal' | 'vegetarian' | 'highProtein';
export type CoachStyle = 'calm' | 'hype' | 'data';
/** 0 is Monday, 6 is Sunday (weeks start on Monday across the app). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const FITNESS_GOALS: readonly FitnessGoal[] = [
  'loseFat',
  'buildMuscle',
  'getFit',
  'feelBetter',
  'event',
];
export const EXPERIENCE_LEVELS: readonly ExperienceLevel[] = ['new', 'some', 'regular'];
export const TRAINING_PLACES: readonly TrainingPlace[] = ['home', 'gym', 'both'];
export const OWNED_EQUIPMENT: readonly OwnedEquipment[] = [
  'none',
  'dumbbells',
  'bands',
  'pullUpBar',
  'bench',
  'gym',
];
export const DIETS: readonly Diet[] = ['none', 'halal', 'vegetarian', 'highProtein'];
export const COACH_STYLES: readonly CoachStyle[] = ['calm', 'hype', 'data'];
export const WEEKDAYS: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];
export const SESSION_MINUTES: readonly number[] = [15, 20, 30, 45, 60];

/** Everything onboarding asks, as stored. Weight lives in the weight log, not here. */
export interface TrainingProfile {
  /** The user's id: one profile per person. */
  readonly id: string;
  readonly displayName: string | null;
  readonly goal: FitnessGoal;
  readonly birthYear: number;
  readonly heightCm: number;
  /** null when the person prefers not to say. */
  readonly sex: Sex | null;
  readonly experience: ExperienceLevel;
  readonly place: TrainingPlace;
  readonly equipment: readonly OwnedEquipment[];
  /** What the person's gym has (see GYM_KIT_CHOICES); null until they say, so every move shows. */
  readonly gymKit: readonly KitItem[] | null;
  readonly trainingDays: readonly Weekday[];
  readonly sessionMinutes: number;
  readonly focusMuscles: readonly MuscleId[];
  readonly avoidMuscles: readonly MuscleId[];
  readonly diet: Diet;
  readonly isFasting: boolean;
  readonly coachStyle: CoachStyle;
  /** YYYY-MM-DD, local: week 1 of the plan starts here. */
  readonly planStartedOn: string;
  /** Epoch ms. */
  readonly onboardedAt: number;
}

export const ageFromBirthYear = (birthYear: number, now: number): number =>
  new Date(now).getUTCFullYear() - birthYear;

export const birthYearFromAge = (ageYears: number, now: number): number =>
  new Date(now).getUTCFullYear() - ageYears;

const WEIGHT_GOAL: Readonly<Record<FitnessGoal, WeightGoal>> = {
  loseFat: 'lose',
  buildMuscle: 'gain',
  getFit: 'maintain',
  feelBetter: 'maintain',
  event: 'maintain',
};

/** Days a week of planned training, as the everyday activity level for the energy estimate. */
const activityFor = (daysPerWeek: number): ActivityLevel => {
  if (daysPerWeek <= 1) return 'sedentary';
  if (daysPerWeek <= 3) return 'light';
  if (daysPerWeek <= 5) return 'moderate';
  return 'active';
};

export interface BodyStats {
  readonly ageYears: number;
  readonly heightCm: number;
  readonly weightKg: number;
}

const averageGoals = (a: NutritionGoals, b: NutritionGoals): NutritionGoals => ({
  kcal: Math.round((a.kcal + b.kcal) / 2),
  proteinG: Math.round((a.proteinG + b.proteinG) / 2),
  carbsG: Math.round((a.carbsG + b.carbsG) / 2),
  fatG: Math.round((a.fatG + b.fatG) / 2),
  waterMl: a.waterMl,
});

/**
 * Daily targets from onboarding answers. When the person prefers not to give their sex, the
 * estimate sits halfway between the two formulas; the calorie floors still apply to each side.
 */
export const goalsForOnboarding = (
  answers: Pick<TrainingProfile, 'goal' | 'sex' | 'trainingDays'>,
  body: BodyStats,
): NutritionGoals => {
  const base = {
    ...body,
    activity: activityFor(answers.trainingDays.length),
    goal: WEIGHT_GOAL[answers.goal],
  };
  const forSex = (sex: Sex): NutritionGoals => {
    const profile: BodyProfile = { ...base, sex };
    const { kcal, proteinG, carbsG, fatG, waterMl } = goalsForProfile(profile);
    return { kcal, proteinG, carbsG, fatG, waterMl };
  };
  return answers.sex ? forSex(answers.sex) : averageGoals(forSex('female'), forSex('male'));
};

export const toBodyProfileGoal = (goal: FitnessGoal): WeightGoal => WEIGHT_GOAL[goal];
export const activityForDays = activityFor;
