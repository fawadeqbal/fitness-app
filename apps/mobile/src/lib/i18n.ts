import type { defaultResource } from '@fitness/i18n';
import { resolveLocale, resources, type Locale } from '@fitness/i18n';
import { getLocales } from 'expo-localization';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { savedLocale } from './locale-preference';
import { reportError } from './report-error';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof defaultResource };
  }
}

/** Device language if supported (en, ur), else English. */
export const deviceLocale = (): Locale =>
  resolveLocale(getLocales().map((locale) => locale.languageTag));

export function initI18n(locale: Locale = savedLocale() ?? deviceLocale()) {
  if (!i18next.isInitialized) {
    i18next
      .use(initReactI18next)
      .init({
        resources,
        lng: locale,
        fallbackLng: 'en',
        interpolation: { escapeValue: false },
        returnNull: false,
      })
      .catch(reportError);
  }
  return i18next;
}
