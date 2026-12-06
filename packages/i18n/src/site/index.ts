import type { Locale } from '../types';
import { siteEn } from './en';
import type { SiteTranslationShape } from './types';
import { siteUr } from './ur';

export type { SiteTranslationShape } from './types';

/** Marketing website copy. The site renders one static page per locale, so no runtime i18n. */
export const siteCopy: Readonly<Record<Locale, SiteTranslationShape>> = { en: siteEn, ur: siteUr };
