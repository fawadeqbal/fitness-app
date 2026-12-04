import {
  CATALOG_LIMITS,
  EXERCISE_CATEGORIES,
  EXERCISE_LEVEL_IDS,
  EXERCISE_PLACES,
  KIT_ITEMS,
  MOVEMENT_PATTERNS,
  MUSCLE_IDS,
  SET_KINDS,
  equipmentClassOf,
  isSlug,
  type ExerciseEntry,
} from '@fitness/core';
import { z } from 'zod';

const muscles = z.array(z.enum(MUSCLE_IDS));
const lines = (maxLength: number) =>
  z.array(z.string().min(1).max(maxLength)).max(CATALOG_LIMITS.stepsMax);
const slug = z.string().refine(isSlug, 'slug');
const mistakeText = z.string().max(CATALOG_LIMITS.mistakeMaxLength);

/** One entry of the `mistakes` jsonb column. */
export const exerciseMistakeRowSchema = z.object({
  title_en: mistakeText.min(1),
  title_ur: mistakeText,
  fix_en: mistakeText.min(1),
  fix_ur: mistakeText,
});

/** `exercises` row, as the admin panel and the app read and write it. */
export const exerciseRowSchema = z.object({
  id: slug,
  name_en: z.string().min(1).max(CATALOG_LIMITS.nameMaxLength),
  name_ur: z.string().max(CATALOG_LIMITS.nameMaxLength),
  tip_en: z.string().max(CATALOG_LIMITS.tipMaxLength),
  tip_ur: z.string().max(CATALOG_LIMITS.tipMaxLength),
  primary_muscles: muscles.min(1).max(CATALOG_LIMITS.primaryMusclesMax),
  secondary_muscles: muscles.max(CATALOG_LIMITS.secondaryMusclesMax),
  /** Coarse class, always derived from `kit` when written. */
  equipment: z.string(),
  category: z.enum(EXERCISE_CATEGORIES),
  pattern: z.enum(MOVEMENT_PATTERNS),
  kit: z.array(z.enum(KIT_ITEMS)).max(CATALOG_LIMITS.kitMax),
  places: z.array(z.enum(EXERCISE_PLACES)).min(1),
  level: z.enum(EXERCISE_LEVEL_IDS),
  set_kind: z.enum(SET_KINDS),
  steps_en: lines(CATALOG_LIMITS.stepMaxLength),
  steps_ur: lines(CATALOG_LIMITS.stepMaxLength),
  mistakes: z.array(exerciseMistakeRowSchema).max(CATALOG_LIMITS.mistakesMax),
  family: slug.nullable(),
  motion_id: slug.nullable(),
  is_published: z.boolean(),
});

export type ExerciseRow = z.infer<typeof exerciseRowSchema>;

/** Columns to select, in one place for every reader. */
export const EXERCISE_COLUMNS =
  'id, name_en, name_ur, tip_en, tip_ur, primary_muscles, secondary_muscles, equipment, category, pattern, kit, places, level, set_kind, steps_en, steps_ur, mistakes, family, motion_id, is_published';

export const parseExerciseRow = (input: unknown): ExerciseEntry => {
  const row = exerciseRowSchema.parse(input);
  return {
    id: row.id,
    name: { en: row.name_en, ur: row.name_ur },
    tip: { en: row.tip_en, ur: row.tip_ur },
    primaryMuscles: row.primary_muscles,
    secondaryMuscles: row.secondary_muscles,
    category: row.category,
    pattern: row.pattern,
    kit: row.kit,
    places: row.places,
    level: row.level,
    setKind: row.set_kind,
    steps: { en: row.steps_en, ur: row.steps_ur },
    mistakes: row.mistakes.map((m) => ({
      title: { en: m.title_en, ur: m.title_ur },
      fix: { en: m.fix_en, ur: m.fix_ur },
    })),
    family: row.family,
    motionId: row.motion_id,
    isPublished: row.is_published,
  };
};

export const toExerciseRow = (entry: ExerciseEntry): ExerciseRow => ({
  id: entry.id,
  name_en: entry.name.en,
  name_ur: entry.name.ur,
  tip_en: entry.tip.en,
  tip_ur: entry.tip.ur,
  primary_muscles: [...entry.primaryMuscles],
  secondary_muscles: [...entry.secondaryMuscles],
  equipment: equipmentClassOf(entry.kit),
  category: entry.category,
  pattern: entry.pattern,
  kit: [...entry.kit],
  places: [...entry.places],
  level: entry.level,
  set_kind: entry.setKind,
  steps_en: [...entry.steps.en],
  steps_ur: [...entry.steps.ur],
  mistakes: entry.mistakes.map((m) => ({
    title_en: m.title.en,
    title_ur: m.title.ur,
    fix_en: m.fix.en,
    fix_ur: m.fix.ur,
  })),
  family: entry.family,
  motion_id: entry.motionId,
  is_published: entry.isPublished,
});
