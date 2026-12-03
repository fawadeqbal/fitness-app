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

/** Exercise form. Messages are i18n keys; `max` values are passed when translating. */
export const exerciseFormSchema = z.object({
  id: z.string().trim().refine(isSlug, { error: 'exercises.fields.idInvalid' }),
  nameEn: z
    .string()
    .trim()
    .min(1, { error: 'common.required' })
    .max(CATALOG_LIMITS.nameMaxLength, { error: 'common.tooLong' }),
  nameUr: z.string().trim().max(CATALOG_LIMITS.nameMaxLength, { error: 'common.tooLong' }),
  tipEn: z.string().trim().max(CATALOG_LIMITS.tipMaxLength, { error: 'common.tooLong' }),
  tipUr: z.string().trim().max(CATALOG_LIMITS.tipMaxLength, { error: 'common.tooLong' }),
  primaryMuscles: z
    .array(z.enum(MUSCLE_IDS))
    .min(1, { error: 'exercises.fields.primaryInvalid' })
    .max(CATALOG_LIMITS.primaryMusclesMax, { error: 'exercises.fields.primaryInvalid' }),
  secondaryMuscles: z
    .array(z.enum(MUSCLE_IDS))
    .max(CATALOG_LIMITS.secondaryMusclesMax, { error: 'exercises.fields.secondaryInvalid' }),
  equipment: z.enum(EQUIPMENT_IDS),
  level: z.enum(EXERCISE_LEVEL_IDS),
  setKind: z.enum(SET_KINDS),
  isPublished: z.boolean(),
});

export type ExerciseForm = z.infer<typeof exerciseFormSchema>;

export const emptyExerciseForm: ExerciseForm = {
  id: '',
  nameEn: '',
  nameUr: '',
  tipEn: '',
  tipUr: '',
  primaryMuscles: [],
  secondaryMuscles: [],
  equipment: 'none',
  level: 'beginner',
  setKind: 'reps',
  isPublished: false,
};

export const toExerciseForm = (entry: ExerciseEntry): ExerciseForm => ({
  id: entry.id,
  nameEn: entry.name.en,
  nameUr: entry.name.ur,
  tipEn: entry.tip.en,
  tipUr: entry.tip.ur,
  primaryMuscles: [...entry.primaryMuscles],
  // A muscle is either main or secondary, never both.
  secondaryMuscles: entry.secondaryMuscles.filter((m) => !entry.primaryMuscles.includes(m)),
  equipment: entry.equipment,
  level: entry.level,
  setKind: entry.setKind,
  isPublished: entry.isPublished,
});

export const fromExerciseForm = (form: ExerciseForm): ExerciseEntry => ({
  id: form.id,
  name: { en: form.nameEn, ur: form.nameUr },
  tip: { en: form.tipEn, ur: form.tipUr },
  primaryMuscles: form.primaryMuscles,
  secondaryMuscles: form.secondaryMuscles.filter((m) => !form.primaryMuscles.includes(m)),
  equipment: form.equipment,
  level: form.level,
  setKind: form.setKind,
  isPublished: form.isPublished,
});
