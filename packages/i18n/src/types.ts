import type { en } from './locales/en';

/** Same keys as English, any string values. Missing or extra keys in a locale fail tsc. */
type DeepStrings<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };
export type TranslationShape = DeepStrings<typeof en>;

export type Locale = 'en' | 'ur';
