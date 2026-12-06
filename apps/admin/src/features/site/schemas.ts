import { isValidDownloadUrl, SITE_LIMITS, type SiteSettings } from '@fitness/core';
import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max, { error: 'common.tooLong' });

/** Site settings form. Messages are i18n keys. */
export const siteFormSchema = z.object({
  downloadUrl: z.string().trim().refine(isValidDownloadUrl, { error: 'site.fields.urlInvalid' }),
  labelEn: text(SITE_LIMITS.downloadLabelMaxLength).min(1, { error: 'common.required' }),
  labelUr: text(SITE_LIMITS.downloadLabelMaxLength),
  noteEn: text(SITE_LIMITS.downloadNoteMaxLength),
  noteUr: text(SITE_LIMITS.downloadNoteMaxLength),
});

export type SiteForm = z.output<typeof siteFormSchema>;

export const toSiteForm = (settings: SiteSettings): SiteForm => ({
  downloadUrl: settings.downloadUrl,
  labelEn: settings.downloadLabel.en,
  labelUr: settings.downloadLabel.ur,
  noteEn: settings.downloadNote.en,
  noteUr: settings.downloadNote.ur,
});

export const fromSiteForm = (form: SiteForm): SiteSettings => ({
  downloadUrl: form.downloadUrl,
  downloadLabel: { en: form.labelEn, ur: form.labelUr },
  downloadNote: { en: form.noteEn, ur: form.noteUr },
  updatedAt: null,
});
