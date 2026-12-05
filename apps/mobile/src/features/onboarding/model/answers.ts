import {
  addDays,
  ageFromBirthYear,
  birthYearFromAge,
  PROFILE_LIMITS,
  weekdayOf,
  type CoachStyle,
  type Diet,
  type ExperienceLevel,
  type FitnessGoal,
  type KitItem,
  type MuscleId,
  type OwnedEquipment,
  type TrainingPlace,
  type TrainingProfile,
  type Weekday,
} from '@fitness/core';
import { z } from 'zod';

import type { HealthSourceId } from './health-sources';

export type SexAnswer = 'male' | 'female' | 'unspecified';

/** What the person has answered so far. Metric units, like everything stored. */
export interface Answers {
  name: string;
  goal: FitnessGoal | null;
  ageYears: number;
  heightCm: number;
  weightKg: number;
  sex: SexAnswer;
  experience: ExperienceLevel;
  place: TrainingPlace;
  equipment: OwnedEquipment[];
  /** null until the person says what their gym has. */
  gymKit: KitItem[] | null;
  trainingDays: Weekday[];
  sessionMinutes: number;
  focusMuscles: MuscleId[];
  avoidMuscles: MuscleId[];
  diet: Diet;
  isFasting: boolean;
  coachStyle: CoachStyle;
  /** Health data sources the person wants to connect (asked for permission when first read). */
  healthSources: HealthSourceId[];
}

/** Friendly starting values: most people only nudge them. */
export const START_ANSWERS: Answers = {
  name: '',
  goal: null,
  ageYears: 25,
  heightCm: 170,
  weightKg: 70,
  sex: 'unspecified',
  experience: 'new',
  place: 'home',
  equipment: ['none'],
  gymKit: null,
  trainingDays: [0, 2, 4],
  sessionMinutes: 30,
  focusMuscles: [],
  avoidMuscles: [],
  diet: 'none',
  isFasting: false,
  coachStyle: 'calm',
  healthSources: [],
};

export const NAME_MAX = 60;
export const nameSchema = z.string().trim().max(NAME_MAX, 'onboarding.about.nameError');

export const BODY_LIMITS = {
  ageYears: PROFILE_LIMITS.ageYears,
  heightCm: PROFILE_LIMITS.heightCm,
  weightKg: PROFILE_LIMITS.weightKg,
} as const;

/**
 * What the about-you sliders span: narrower than what a profile accepts, so a drag lands on a
 * whole number, yet wide enough that almost everyone fits. Screen readers step by one.
 */
export const SLIDER_RANGE = {
  ageYears: { min: BODY_LIMITS.ageYears.min, max: 90 },
  heightCm: { min: BODY_LIMITS.heightCm.min, max: 220 },
  weightKg: { min: BODY_LIMITS.weightKg.min, max: 250 },
} as const;

export const clampBody = (key: keyof typeof BODY_LIMITS, value: number): number =>
  Math.min(BODY_LIMITS[key].max, Math.max(BODY_LIMITS[key].min, value));

export const toggle = <T>(list: readonly T[], value: T): T[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/** Bodyweight-only is exclusive: picking it clears kit, and picking kit clears it. */
export const toggleEquipment = (
  list: readonly OwnedEquipment[],
  value: OwnedEquipment,
): OwnedEquipment[] => {
  if (value === 'none') return ['none'];
  const next = toggle(
    list.filter((item) => item !== 'none'),
    value,
  );
  return next.length === 0 ? ['none'] : next;
};

/** Marks a muscle as focus or avoid; a muscle is never both. */
export const markMuscle = (
  answers: Pick<Answers, 'focusMuscles' | 'avoidMuscles'>,
  muscle: MuscleId,
  as: 'focus' | 'avoid',
): Pick<Answers, 'focusMuscles' | 'avoidMuscles'> =>
  as === 'focus'
    ? {
        focusMuscles: toggle(answers.focusMuscles, muscle),
        avoidMuscles: answers.avoidMuscles.filter((m) => m !== muscle),
      }
    : {
        avoidMuscles: toggle(answers.avoidMuscles, muscle),
        focusMuscles: answers.focusMuscles.filter((m) => m !== muscle),
      };

/** The first Monday on or before `today`: week 1 starts this week. */
const startOfPlanWeek = (today: string): string => addDays(today, -weekdayOf(today));

export interface ProfileContext {
  userId: string;
  today: string;
  now: number;
  /** Kept when editing, so programme weeks keep counting. */
  existing?: TrainingProfile | null;
}

export const toProfile = (answers: Answers, context: ProfileContext): TrainingProfile => ({
  id: context.userId,
  displayName: answers.name.trim() === '' ? null : answers.name.trim(),
  goal: answers.goal ?? 'getFit',
  birthYear: birthYearFromAge(answers.ageYears, context.now),
  heightCm: Math.round(answers.heightCm),
  sex: answers.sex === 'unspecified' ? null : answers.sex,
  experience: answers.experience,
  place: answers.place,
  equipment: answers.equipment,
  gymKit: answers.place === 'home' ? null : answers.gymKit,
  trainingDays: [...answers.trainingDays].sort((a, b) => a - b),
  sessionMinutes: answers.sessionMinutes,
  focusMuscles: answers.focusMuscles,
  avoidMuscles: answers.avoidMuscles,
  diet: answers.diet,
  isFasting: answers.isFasting,
  coachStyle: answers.coachStyle,
  planStartedOn: context.existing?.planStartedOn ?? startOfPlanWeek(context.today),
  onboardedAt: context.existing?.onboardedAt ?? context.now,
});

/** Pre-fills the flow from a saved profile (edit mode). */
export const fromProfile = (
  profile: TrainingProfile,
  weightKg: number | null,
  now: number,
): Answers => ({
  name: profile.displayName ?? '',
  goal: profile.goal,
  ageYears: clampBody('ageYears', ageFromBirthYear(profile.birthYear, now)),
  heightCm: profile.heightCm,
  weightKg: weightKg ?? START_ANSWERS.weightKg,
  sex: profile.sex ?? 'unspecified',
  experience: profile.experience,
  place: profile.place,
  equipment: [...profile.equipment],
  gymKit: profile.gymKit === null ? null : [...profile.gymKit],
  trainingDays: [...profile.trainingDays],
  sessionMinutes: profile.sessionMinutes,
  focusMuscles: [...profile.focusMuscles],
  avoidMuscles: [...profile.avoidMuscles],
  diet: profile.diet,
  isFasting: profile.isFasting,
  coachStyle: profile.coachStyle,
  healthSources: [],
});
