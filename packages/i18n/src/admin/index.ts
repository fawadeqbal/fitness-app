import type { Locale } from '../types';
import { adminEn } from './en';
import type { AdminTranslationShape } from './types';
import { adminUr } from './ur';

export type { AdminTranslationShape } from './types';

/** Admin panel resources, one i18next namespace (`translation`) per locale. */
export const adminResources: Readonly<Record<Locale, { translation: AdminTranslationShape }>> = {
  en: { translation: adminEn },
  ur: { translation: adminUr },
};

export { adminEn as adminDefaultResource };
