import { en } from './locales/en';
import { ur } from './locales/ur';
import type { Locale, TranslationShape } from './types';

export type { Locale, TranslationShape } from './types';

export const DEFAULT_LOCALE: Locale = 'en';
export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'ur'];

export const resources: Readonly<Record<Locale, { translation: TranslationShape }>> = {
  en: { translation: en },
  ur: { translation: ur },
};

const RTL_LOCALES: ReadonlySet<Locale> = new Set(['ur']);
export const isRtl = (locale: Locale): boolean => RTL_LOCALES.has(locale);

/** Picks the first supported language from the device's preference list. */
export const resolveLocale = (preferred: readonly string[]): Locale => {
  for (const tag of preferred) {
    const language = tag.split('-')[0]?.toLowerCase();
    const match = SUPPORTED_LOCALES.find((locale) => locale === language);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
};

/** The English resource, for i18next's typed `t()` (see apps/mobile/src/lib/i18n). */
export { en as defaultResource };

export { adminDefaultResource, adminResources, type AdminTranslationShape } from './admin';
export { siteCopy, type SiteTranslationShape } from './site';
