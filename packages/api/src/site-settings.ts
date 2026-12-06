import { SITE_LIMITS, type SiteSettings } from '@fitness/core';
import { z } from 'zod';

/** `site_settings` row (one row; the public website reads it with the anon key). */
export const siteSettingsRowSchema = z.object({
  download_url: z.string().max(SITE_LIMITS.downloadUrlMaxLength),
  download_label_en: z.string().min(1).max(SITE_LIMITS.downloadLabelMaxLength),
  download_label_ur: z.string().max(SITE_LIMITS.downloadLabelMaxLength),
  download_note_en: z.string().max(SITE_LIMITS.downloadNoteMaxLength),
  download_note_ur: z.string().max(SITE_LIMITS.downloadNoteMaxLength),
  updated_at: z.string(),
});

export type SiteSettingsRow = z.infer<typeof siteSettingsRowSchema>;
/** The columns staff may change (column-level grant in the migration). */
export type SiteSettingsUpdate = Omit<SiteSettingsRow, 'updated_at'>;

export const SITE_SETTINGS_COLUMNS =
  'download_url, download_label_en, download_label_ur, download_note_en, download_note_ur, updated_at';

export const parseSiteSettingsRow = (input: unknown): SiteSettings => {
  const row = siteSettingsRowSchema.parse(input);
  const updatedAt = Date.parse(row.updated_at);
  return {
    downloadUrl: row.download_url,
    downloadLabel: { en: row.download_label_en, ur: row.download_label_ur },
    downloadNote: { en: row.download_note_en, ur: row.download_note_ur },
    updatedAt: Number.isNaN(updatedAt) ? null : updatedAt,
  };
};

export const toSiteSettingsUpdate = (settings: SiteSettings): SiteSettingsUpdate => ({
  download_url: settings.downloadUrl,
  download_label_en: settings.downloadLabel.en,
  download_label_ur: settings.downloadLabel.ur,
  download_note_en: settings.downloadNote.en,
  download_note_ur: settings.downloadNote.ur,
});
