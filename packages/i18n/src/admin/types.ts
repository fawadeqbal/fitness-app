import type { adminEn } from './en';

type DeepStrings<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };
/** Same keys as English admin copy, any string values. */
export type AdminTranslationShape = DeepStrings<typeof adminEn>;
