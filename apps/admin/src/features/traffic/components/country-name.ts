import type { Locale } from '@fitness/i18n';

const cache = new Map<Locale, Intl.DisplayNames>();

/** "PK" -> "Pakistan" / "پاکستان"; null for an empty or unknown code. */
export function countryName(code: string, locale: Locale): string | null {
  if (!code) return null;
  let names = cache.get(locale);
  if (!names) {
    names = new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' });
    cache.set(locale, names);
  }
  try {
    return names.of(code) ?? null;
  } catch {
    return null;
  }
}
