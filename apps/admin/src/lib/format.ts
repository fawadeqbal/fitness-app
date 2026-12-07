import type { Locale } from '@fitness/i18n';

/** Display formatting only. Numbers stay Western digits in both locales (product decision). */
const tag = (locale: Locale) => (locale === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB');

export const formatNumber = (value: number, locale: Locale): string =>
  new Intl.NumberFormat(tag(locale)).format(value);

export const formatDate = (epochMs: number, locale: Locale): string =>
  new Intl.DateTimeFormat(tag(locale), { day: 'numeric', month: 'short', year: 'numeric' }).format(
    epochMs,
  );

/** Money in currency units, in its own currency, e.g. PKR 499.00. */
export const formatMoney = (amount: number, currency: string, locale: Locale): string =>
  new Intl.NumberFormat(tag(locale), { style: 'currency', currency }).format(amount);

/** A 0..1 ratio as a whole percent, e.g. 0.42 -> 42%. */
export const formatPercent = (ratio: number, locale: Locale): string =>
  new Intl.NumberFormat(tag(locale), { style: 'percent', maximumFractionDigits: 0 }).format(ratio);

/** `YYYY-MM-DD` as a short day, e.g. 3 Dec. */
export const formatIsoDay = (isoDay: string, locale: Locale): string =>
  new Intl.DateTimeFormat(tag(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    Date.parse(isoDay),
  );
