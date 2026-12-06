import type { SiteTranslationShape } from '@fitness/i18n';

import { withBase } from '@/lib/routes';

export type ShowcaseId = keyof SiteTranslationShape['moves']['exercises'];
export type MuscleKey = keyof SiteTranslationShape['muscles'];

export interface ShowcaseExercise {
  id: ShowcaseId;
  /** File name in public/media/3d: `<media>.webp` (animated) and `<media>-still.webp`. */
  media: string;
  works: readonly MuscleKey[];
  helps: readonly MuscleKey[];
}

/** The moves in "Press play on any exercise", rendered from the app's own 3D player. */
export const SHOWCASE: readonly ShowcaseExercise[] = [
  {
    id: 'squat',
    media: 'squat',
    works: ['quadriceps', 'glutes'],
    helps: ['innerThighs', 'hamstrings'],
  },
  { id: 'pushUp', media: 'push-up', works: ['chest', 'triceps'], helps: ['shoulders'] },
  { id: 'rdl', media: 'rdl', works: ['hamstrings', 'glutes'], helps: ['lowerBack', 'innerThighs'] },
  { id: 'bench', media: 'bench', works: ['chest', 'triceps'], helps: ['shoulders'] },
  { id: 'lat', media: 'lat', works: ['lats'], helps: ['biceps', 'upperBack', 'shoulders'] },
  {
    id: 'leg',
    media: 'leg',
    works: ['quadriceps', 'glutes'],
    helps: ['innerThighs', 'hamstrings'],
  },
];

/** Animated clip while playing, a still frame while paused. */
export const clipSrc = (media: string, isPlaying: boolean): string =>
  withBase(`/media/3d/${media}${isPlaying ? '' : '-still'}.webp`);

export const HERO_MEDIA = 'hero';
