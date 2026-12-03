import { CATALOG_LIMITS, CHALLENGE_METRIC_IDS, type ChallengeEntry } from '@fitness/core';
import { z } from 'zod';

const isoDay = z.iso.date({ error: 'common.required' });

/** ChallengeEntry form. Messages are i18n keys. */
export const challengeFormSchema = z
  .object({
    titleEn: z
      .string()
      .trim()
      .min(1, { error: 'common.required' })
      .max(CATALOG_LIMITS.challengeTitleMaxLength, { error: 'common.tooLong' }),
    titleUr: z
      .string()
      .trim()
      .max(CATALOG_LIMITS.challengeTitleMaxLength, { error: 'common.tooLong' }),
    descriptionEn: z
      .string()
      .trim()
      .max(CATALOG_LIMITS.challengeDescriptionMaxLength, { error: 'common.tooLong' }),
    descriptionUr: z
      .string()
      .trim()
      .max(CATALOG_LIMITS.challengeDescriptionMaxLength, { error: 'common.tooLong' }),
    metric: z.enum(CHALLENGE_METRIC_IDS),
    target: z.coerce
      .number<string | number>({ error: 'challenges.fields.targetInvalid' })
      .int({ error: 'challenges.fields.targetInvalid' })
      .min(1, { error: 'challenges.fields.targetInvalid' })
      .max(CATALOG_LIMITS.challengeTargetMax, { error: 'challenges.fields.targetInvalid' }),
    startsOn: isoDay,
    endsOn: isoDay,
    isPublished: z.boolean(),
  })
  .refine((form) => form.endsOn >= form.startsOn, {
    path: ['endsOn'],
    error: 'challenges.fields.endsBeforeStart',
  });

export type ChallengeFormInput = z.input<typeof challengeFormSchema>;
export type ChallengeForm = z.output<typeof challengeFormSchema>;

const DEFAULT_TARGET = 10;

export const emptyChallengeForm = (today: string): ChallengeFormInput => ({
  titleEn: '',
  titleUr: '',
  descriptionEn: '',
  descriptionUr: '',
  metric: 'workouts',
  target: DEFAULT_TARGET,
  startsOn: today,
  endsOn: today,
  isPublished: false,
});

export const toChallengeForm = (challenge: ChallengeEntry): ChallengeFormInput => ({
  titleEn: challenge.title.en,
  titleUr: challenge.title.ur,
  descriptionEn: challenge.description.en,
  descriptionUr: challenge.description.ur,
  metric: challenge.metric,
  target: challenge.target,
  startsOn: challenge.startsOn,
  endsOn: challenge.endsOn,
  isPublished: challenge.isPublished,
});

export const fromChallengeForm = (id: string, form: ChallengeForm): ChallengeEntry => ({
  id,
  title: { en: form.titleEn, ur: form.titleUr },
  description: { en: form.descriptionEn, ur: form.descriptionUr },
  metric: form.metric,
  target: form.target,
  startsOn: form.startsOn,
  endsOn: form.endsOn,
  isPublished: form.isPublished,
});
