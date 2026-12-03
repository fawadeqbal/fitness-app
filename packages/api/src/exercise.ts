import {
  CATALOG_LIMITS,
  EQUIPMENT_IDS,
  EXERCISE_LEVEL_IDS,
  MUSCLE_IDS,
  SET_KINDS,
  isSlug,
  type ExerciseEntry,
} from '@fitness/core';
import { z } from 'zod';

const muscles = z.array(z.enum(MUSCLE_IDS));

/** `exercises` row, as the admin panel and the app read and write it. */
export const exerciseRowSchema = z.object({
  id: z.string().refine(isSlug, 'slug'),
  name_en: z.string().min(1).max(CATALOG_LIMITS.nameMaxLength),
  name_ur: z.string().max(CATALOG_LIMITS.nameMaxLength),
  tip_en: z.string().max(CATALOG_LIMITS.tipMaxLength),
  tip_ur: z.string().max(CATALOG_LIMITS.tipMaxLength),
  primary_muscles: muscles.min(1).max(CATALOG_LIMITS.primaryMusclesMax),
  secondary_muscles: muscles.max(CATALOG_LIMITS.secondaryMusclesMax),
  equipment: z.enum(EQUIPMENT_IDS),
  level: z.enum(EXERCISE_LEVEL_IDS),
  set_kind: z.enum(SET_KINDS),
  is_published: z.boolean(),
});

export type ExerciseRow = z.infer<typeof exerciseRowSchema>;

export const parseExerciseRow = (input: unknown): ExerciseEntry => {
  const row = exerciseRowSchema.parse(input);
  return {
    id: row.id,
    name: { en: row.name_en, ur: row.name_ur },
    tip: { en: row.tip_en, ur: row.tip_ur },
    primaryMuscles: row.primary_muscles,
    secondaryMuscles: row.secondary_muscles,
    equipment: row.equipment,
    level: row.level,
    setKind: row.set_kind,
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
  equipment: entry.equipment,
  level: entry.level,
  set_kind: entry.setKind,
  is_published: entry.isPublished,
});
