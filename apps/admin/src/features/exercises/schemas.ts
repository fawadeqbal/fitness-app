import {
  CATALOG_LIMITS,
  EXERCISE_CATEGORIES,
  EXERCISE_LEVEL_IDS,
  EXERCISE_PLACES,
  KIT_ITEMS,
  MOVEMENT_PATTERNS,
  MUSCLE_IDS,
  SET_KINDS,
  isSlug,
  type ExerciseEntry,
  type ExerciseMistake,
} from '@fitness/core';
import { z } from 'zod';

/** Steps and mistakes are edited one per line; a mistake line is "mistake | fix". */
const MISTAKE_SEPARATOR = '|';

export const toLines = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

interface MistakeLine {
  title: string;
  fix: string;
}

const parseMistakeLine = (line: string): MistakeLine | null => {
  const at = line.indexOf(MISTAKE_SEPARATOR);
  if (at < 0) return null;
  const title = line.slice(0, at).trim();
  const fix = line.slice(at + 1).trim();
  return title && fix ? { title, fix } : null;
};

const withinLength = (lines: readonly string[], max: number) =>
  lines.every((line) => line.length <= max);

const stepsText = z.string().refine(
  (text) => {
    const lines = toLines(text);
    return (
      lines.length <= CATALOG_LIMITS.stepsMax && withinLength(lines, CATALOG_LIMITS.stepMaxLength)
    );
  },
  { error: 'exercises.fields.stepsInvalid' },
);

const mistakeLinesValid = (text: string) =>
  toLines(text).every((line) => {
    const mistake = parseMistakeLine(line);
    return (
      mistake !== null &&
      mistake.title.length <= CATALOG_LIMITS.mistakeMaxLength &&
      mistake.fix.length <= CATALOG_LIMITS.mistakeMaxLength
    );
  });

const optionalSlug = z
  .string()
  .trim()
  .refine((value) => value === '' || isSlug(value), { error: 'exercises.fields.slugInvalid' });

/** Exercise form. Messages are i18n keys; `max` values are passed when translating. */
export const exerciseFormSchema = z
  .object({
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
    category: z.enum(EXERCISE_CATEGORIES),
    pattern: z.enum(MOVEMENT_PATTERNS),
    kit: z
      .array(z.enum(KIT_ITEMS))
      .max(CATALOG_LIMITS.kitMax, { error: 'exercises.fields.kitInvalid' }),
    places: z.array(z.enum(EXERCISE_PLACES)).min(1, { error: 'exercises.fields.placesInvalid' }),
    level: z.enum(EXERCISE_LEVEL_IDS),
    setKind: z.enum(SET_KINDS),
    stepsEn: stepsText,
    stepsUr: stepsText,
    mistakesEn: z
      .string()
      .refine(
        (text) => toLines(text).length <= CATALOG_LIMITS.mistakesMax && mistakeLinesValid(text),
        { error: 'exercises.fields.mistakesInvalid' },
      ),
    mistakesUr: z
      .string()
      .refine(mistakeLinesValid, { error: 'exercises.fields.mistakesUrInvalid' }),
    family: optionalSlug,
    motionId: optionalSlug,
    isPublished: z.boolean(),
  })
  .refine((form) => toLines(form.mistakesUr).length <= toLines(form.mistakesEn).length, {
    error: 'exercises.fields.mistakesUrInvalid',
    path: ['mistakesUr'],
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
  category: 'strength',
  pattern: 'fullBody',
  kit: [],
  places: ['home', 'gym'],
  level: 'beginner',
  setKind: 'reps',
  stepsEn: '',
  stepsUr: '',
  mistakesEn: '',
  mistakesUr: '',
  family: '',
  motionId: '',
  isPublished: false,
};

const mistakesText = (mistakes: readonly ExerciseMistake[], locale: 'en' | 'ur') =>
  mistakes
    .filter((m) => m.title[locale] && m.fix[locale])
    .map((m) => `${m.title[locale]} ${MISTAKE_SEPARATOR} ${m.fix[locale]}`)
    .join('\n');

export const toExerciseForm = (entry: ExerciseEntry): ExerciseForm => ({
  id: entry.id,
  nameEn: entry.name.en,
  nameUr: entry.name.ur,
  tipEn: entry.tip.en,
  tipUr: entry.tip.ur,
  primaryMuscles: [...entry.primaryMuscles],
  // A muscle is either main or secondary, never both.
  secondaryMuscles: entry.secondaryMuscles.filter((m) => !entry.primaryMuscles.includes(m)),
  category: entry.category,
  pattern: entry.pattern,
  kit: [...entry.kit],
  places: [...entry.places],
  level: entry.level,
  setKind: entry.setKind,
  stepsEn: entry.steps.en.join('\n'),
  stepsUr: entry.steps.ur.join('\n'),
  mistakesEn: mistakesText(entry.mistakes, 'en'),
  mistakesUr: mistakesText(entry.mistakes, 'ur'),
  family: entry.family ?? '',
  motionId: entry.motionId ?? '',
  isPublished: entry.isPublished,
});

/** English mistakes lead; Urdu lines pair with them by position. */
const fromMistakeLines = (en: string, ur: string): ExerciseMistake[] => {
  const urdu = toLines(ur).map(parseMistakeLine);
  return toLines(en).flatMap((line, index) => {
    const mistake = parseMistakeLine(line);
    if (!mistake) return [];
    const translated = urdu[index];
    return [
      {
        title: { en: mistake.title, ur: translated?.title ?? '' },
        fix: { en: mistake.fix, ur: translated?.fix ?? '' },
      },
    ];
  });
};

export const fromExerciseForm = (form: ExerciseForm): ExerciseEntry => ({
  id: form.id,
  name: { en: form.nameEn, ur: form.nameUr },
  tip: { en: form.tipEn, ur: form.tipUr },
  primaryMuscles: form.primaryMuscles,
  secondaryMuscles: form.secondaryMuscles.filter((m) => !form.primaryMuscles.includes(m)),
  category: form.category,
  pattern: form.pattern,
  kit: form.kit,
  places: form.places,
  level: form.level,
  setKind: form.setKind,
  steps: { en: toLines(form.stepsEn), ur: toLines(form.stepsUr) },
  mistakes: fromMistakeLines(form.mistakesEn, form.mistakesUr),
  family: form.family || null,
  motionId: form.motionId || null,
  isPublished: form.isPublished,
});
