import type { Database } from '../database.types';
import {
  parseSiteSettingsRow,
  toSiteSettingsUpdate,
  type SiteSettingsUpdate,
} from '../site-settings';

const row = {
  download_url: 'https://github.com/acme/app/releases/download/v1.4.0/app.apk',
  download_label_en: 'Download for Android',
  download_label_ur: 'اینڈرائیڈ کے لیے ڈاؤن لوڈ کریں',
  download_note_en: 'Version 1.4 · 38 MB',
  download_note_ur: '',
  updated_at: '2026-12-06T14:00:00.123456+00:00',
};

describe('site settings rows', () => {
  it('maps a row to the domain and back to an update', () => {
    const settings = parseSiteSettingsRow(row);
    expect(settings).toEqual({
      downloadUrl: row.download_url,
      downloadLabel: { en: 'Download for Android', ur: row.download_label_ur },
      downloadNote: { en: 'Version 1.4 · 38 MB', ur: '' },
      updatedAt: Date.parse('2026-12-06T14:00:00.123Z'),
    });
    expect(toSiteSettingsUpdate(settings)).toEqual({
      download_url: row.download_url,
      download_label_en: row.download_label_en,
      download_label_ur: row.download_label_ur,
      download_note_en: row.download_note_en,
      download_note_ur: row.download_note_ur,
    });
  });

  it('rejects a row without English button text', () => {
    expect(() => parseSiteSettingsRow({ ...row, download_label_en: '' })).toThrow();
  });

  it('updates are valid for the generated table types', () => {
    const update: SiteSettingsUpdate = toSiteSettingsUpdate(parseSiteSettingsRow(row));
    const asTableUpdate: Database['public']['Tables']['site_settings']['Update'] = update;
    expect(asTableUpdate.download_url).toBe(row.download_url);
  });
});
