import {
  COACH_STYLES,
  DIETS,
  EXPERIENCE_LEVELS,
  FITNESS_GOALS,
  KIT_ITEMS,
  OWNED_EQUIPMENT,
  TRAINING_PLACES,
  type DailyCheckIn,
  type Mood,
  type MuscleId,
  type TrainingProfile,
  type Weekday,
} from '@fitness/core';
import { z } from 'zod';

const MUSCLE_IDS = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'lats',
  'traps',
  'lowerBack',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
] as const satisfies readonly MuscleId[];

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const MAX_WEEKDAY = 6;
const MAX_NAME = 60;

/** `training_profiles` row: what onboarding asked. */
export const trainingProfileRowSchema = z.object({
  /** The owner's user id ('local' in device-only mode). */
  id: z.string().min(1),
  display_name: z.string().min(1).max(MAX_NAME).nullable(),
  goal: z.enum(FITNESS_GOALS),
  birth_year: z.int(),
  height_cm: z.int(),
  sex: z.enum(['female', 'male']).nullable(),
  experience: z.enum(EXPERIENCE_LEVELS),
  training_place: z.enum(TRAINING_PLACES),
  equipment: z.array(z.enum(OWNED_EQUIPMENT)),
  /** Missing on rows cached before the gym kit question shipped. */
  gym_kit: z.array(z.enum(KIT_ITEMS)).nullable().default(null),
  training_days: z.array(z.int().min(0).max(MAX_WEEKDAY)).min(1),
  session_minutes: z.int().positive(),
  focus_muscles: z.array(z.enum(MUSCLE_IDS)),
  avoid_muscles: z.array(z.enum(MUSCLE_IDS)),
  diet: z.enum(DIETS),
  is_fasting: z.boolean(),
  coach_style: z.enum(COACH_STYLES),
  plan_started_on: isoDate,
  onboarded_at: z.iso.datetime({ offset: true }),
});
export type TrainingProfileRow = z.infer<typeof trainingProfileRowSchema>;

export const toTrainingProfileRow = (profile: TrainingProfile): TrainingProfileRow => ({
  id: profile.id,
  display_name: profile.displayName,
  goal: profile.goal,
  birth_year: profile.birthYear,
  height_cm: profile.heightCm,
  sex: profile.sex,
  experience: profile.experience,
  training_place: profile.place,
  equipment: [...profile.equipment],
  gym_kit: profile.gymKit === null ? null : [...profile.gymKit],
  training_days: [...profile.trainingDays],
  session_minutes: profile.sessionMinutes,
  focus_muscles: [...profile.focusMuscles],
  avoid_muscles: [...profile.avoidMuscles],
  diet: profile.diet,
  is_fasting: profile.isFasting,
  coach_style: profile.coachStyle,
  plan_started_on: profile.planStartedOn,
  onboarded_at: new Date(profile.onboardedAt).toISOString(),
});

export const parseTrainingProfileRow = (input: unknown): TrainingProfile => {
  const row = trainingProfileRowSchema.parse(input);
  return {
    id: row.id,
    displayName: row.display_name,
    goal: row.goal,
    birthYear: row.birth_year,
    heightCm: row.height_cm,
    sex: row.sex,
    experience: row.experience,
    place: row.training_place,
    equipment: row.equipment,
    gymKit: row.gym_kit,
    trainingDays: row.training_days as Weekday[],
    sessionMinutes: row.session_minutes,
    focusMuscles: row.focus_muscles,
    avoidMuscles: row.avoid_muscles,
    diet: row.diet,
    isFasting: row.is_fasting,
    coachStyle: row.coach_style,
    planStartedOn: row.plan_started_on,
    onboardedAt: Date.parse(row.onboarded_at),
  };
};

const MAX_MOOD = 4;

/** `daily_checkins` row. */
export const dailyCheckInRowSchema = z.object({
  id: z.uuid(),
  day: isoDate,
  mood: z.int().min(0).max(MAX_MOOD).nullable(),
  moved_workout: z.boolean(),
  /** Missing on rows cached before plan-ahead shipped. */
  training_place: z.enum(['home', 'gym']).nullable().default(null),
  /** Missing on rows cached before the weekly planner shipped. */
  plan_off: z.boolean().default(false),
});
export type DailyCheckInRow = z.infer<typeof dailyCheckInRowSchema>;

export const toDailyCheckInRow = (checkIn: DailyCheckIn): DailyCheckInRow => ({
  id: checkIn.id,
  day: checkIn.day,
  mood: checkIn.mood,
  moved_workout: checkIn.movedWorkout,
  training_place: checkIn.place,
  plan_off: checkIn.isPlanOff,
});

export const parseDailyCheckInRow = (input: unknown): DailyCheckIn => {
  const row = dailyCheckInRowSchema.parse(input);
  return {
    id: row.id,
    day: row.day,
    mood: row.mood as Mood | null,
    movedWorkout: row.moved_workout,
    place: row.training_place,
    isPlanOff: row.plan_off,
  };
};

const count = z.number().int().nonnegative();

/** `admin_analytics()` result. */
export const adminAnalyticsSchema = z.object({
  funnel: z.object({
    signed_up: count,
    onboarded: count,
    first_workout: count,
    three_workouts: count,
  }),
  cohorts: z.array(z.object({ week: isoDate, size: count, retained: z.array(count) })),
  features_7d: z.object({
    workouts: count,
    meals: count,
    water: count,
    weight: count,
    coach: count,
    check_ins: count,
  }),
  coach_messages_7d: count,
  active_users_7d: count,
});
export type AdminAnalytics = z.infer<typeof adminAnalyticsSchema>;
