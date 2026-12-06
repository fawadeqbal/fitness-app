import type { Locale, LocalizedText } from '../workout/types';

/** Limits shared by the admin form, the row schema and the database checks (supabase/migrations). */
export const SITE_LIMITS = {
  downloadUrlMaxLength: 2048,
  downloadLabelMaxLength: 40,
  downloadNoteMaxLength: 120,
} as const;

/** What the public marketing site shows around its Download buttons. Staff edit it in the admin panel. */
export interface SiteSettings {
  /** https link to the app file or store page; empty until staff set one. */
  readonly downloadUrl: string;
  readonly downloadLabel: LocalizedText;
  /** The small line under the button, e.g. version and file size. */
  readonly downloadNote: LocalizedText;
  /** Epoch ms of the last change; null before the first save is read back. */
  readonly updatedAt: number | null;
}

const HTTPS_HOST = /^https:\/\/[^\s/]+\.[^\s]+$/;

/** Empty (not set) or an https link with a dotted host, the same rule as the database check. */
export function isValidDownloadUrl(url: string): boolean {
  if (url === '') return true;
  return url.length <= SITE_LIMITS.downloadUrlMaxLength && HTTPS_HOST.test(url);
}

/** The text for one locale, falling back to English when a translation is still empty. */
export const localizedOrEnglish = (text: LocalizedText, locale: Locale): string =>
  text[locale].trim() || text.en;

/** Where a Download button should go: the staff-set link, else the build's fallback. */
export const resolveDownloadUrl = (settings: SiteSettings | null, fallbackUrl: string): string =>
  settings && settings.downloadUrl !== '' ? settings.downloadUrl : fallbackUrl;
