import { CATALOG_LIMITS, CHALLENGE_METRIC_IDS, type ChallengeEntry } from '@fitness/core';
import { z } from 'zod';

/** `challenges` row. Dates are whole days (`YYYY-MM-DD`). */
export const challengeRowSchema = z
  .object({
    id: z.uuid(),
    title_en: z.string().min(1).max(CATALOG_LIMITS.challengeTitleMaxLength),
    title_ur: z.string().max(CATALOG_LIMITS.challengeTitleMaxLength),
    description_en: z.string().max(CATALOG_LIMITS.challengeDescriptionMaxLength),
    description_ur: z.string().max(CATALOG_LIMITS.challengeDescriptionMaxLength),
    metric: z.enum(CHALLENGE_METRIC_IDS),
    target: z.number().int().min(1).max(CATALOG_LIMITS.challengeTargetMax),
    starts_on: z.iso.date(),
    ends_on: z.iso.date(),
    is_published: z.boolean(),
  })
  .refine((row) => row.ends_on >= row.starts_on, {
    path: ['ends_on'],
    message: 'ends_before_start',
  });

export type ChallengeRow = z.infer<typeof challengeRowSchema>;

export const parseChallengeRow = (input: unknown): ChallengeEntry => {
  const row = challengeRowSchema.parse(input);
  return {
    id: row.id,
    title: { en: row.title_en, ur: row.title_ur },
    description: { en: row.description_en, ur: row.description_ur },
    metric: row.metric,
    target: row.target,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    isPublished: row.is_published,
  };
};

export const toChallengeRow = (challenge: ChallengeEntry): ChallengeRow => ({
  id: challenge.id,
  title_en: challenge.title.en,
  title_ur: challenge.title.ur,
  description_en: challenge.description.en,
  description_ur: challenge.description.ur,
  metric: challenge.metric,
  target: challenge.target,
  starts_on: challenge.startsOn,
  ends_on: challenge.endsOn,
  is_published: challenge.isPublished,
});
