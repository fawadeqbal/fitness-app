import { adminResources, isRtl, resolveLocale, type adminDefaultResource } from '@fitness/i18n';
import type { Locale } from '@fitness/i18n';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { reportError } from './report-error';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof adminDefaultResource };
  }
}

/** Browser language if supported (en, ur), else English. */
export const browserLocale = (): Locale =>
  resolveLocale(typeof navigator === 'undefined' ? [] : navigator.languages);

export function initI18n(locale: Locale = 'en') {
  if (!i18next.isInitialized) {
    i18next
      .use(initReactI18next)
      .init({
        resources: adminResources,
        lng: locale,
        fallbackLng: 'en',
        interpolation: { escapeValue: false },
        returnNull: false,
      })
      .catch(reportError);
  }
  return i18next;
}

/** Switches copy and page direction together (Urdu is right to left). */
export function applyLocale(locale: Locale): void {
  i18next.changeLanguage(locale).catch(reportError);
  document.documentElement.lang = locale;
  document.documentElement.dir = isRtl(locale) ? 'rtl' : 'ltr';
}

/**
 * Keys our own code produces (AppError.messageKey, Zod messages) are plain strings; this is
 * the one typed boundary where they meet `t()`. The i18n tests keep the keys in step.
 */
export const asMessageKey = (key: string) => key as 'errors.unknown';
