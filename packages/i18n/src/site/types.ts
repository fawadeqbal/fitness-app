import type { siteEn } from './en';

type DeepStrings<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };
/** Same keys as the English site copy, any string values. */
export type SiteTranslationShape = DeepStrings<typeof siteEn>;
