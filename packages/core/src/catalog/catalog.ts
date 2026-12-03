import type { ChallengeEntry, ChallengeEntryStatus, IsoDay } from './types';
import { CATALOG_LIMITS } from './types';

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DIACRITICS = /[̀-ͯ]/g;

/** `Goblet Squat (DB)` -> `goblet-squat-db`. Same rule as the `exercises.id` check. */
export const slugify = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, CATALOG_LIMITS.slugMaxLength)
    .replace(/-+$/, '');

export const isSlug = (value: string): boolean =>
  value.length <= CATALOG_LIMITS.slugMaxLength && SLUG_PATTERN.test(value);

/** The UTC calendar day of an instant. Time is passed in, never read. */
export const toIsoDay = (epochMs: number): IsoDay => new Date(epochMs).toISOString().slice(0, 10);

/** Where a challenge is in its life, on `today` (ISO days compare as strings). */
export const challengeEntryStatus = (
  challenge: Pick<ChallengeEntry, 'isPublished' | 'startsOn' | 'endsOn'>,
  today: IsoDay,
): ChallengeEntryStatus => {
  if (!challenge.isPublished) return 'draft';
  if (today < challenge.startsOn) return 'scheduled';
  if (today > challenge.endsOn) return 'ended';
  return 'live';
};

/** Whole days a challenge runs, counting both ends. */
export const challengeLengthDays = (
  challenge: Pick<ChallengeEntry, 'startsOn' | 'endsOn'>,
): number => {
  const msPerDay = 86_400_000;
  return Math.round((Date.parse(challenge.endsOn) - Date.parse(challenge.startsOn)) / msPerDay) + 1;
};
