import {
  isValidDownloadUrl,
  localizedOrEnglish,
  resolveDownloadUrl,
  SITE_LIMITS,
  type SiteSettings,
} from '../site/site-settings';

const settings = (downloadUrl: string): SiteSettings => ({
  downloadUrl,
  downloadLabel: { en: 'Download for Android', ur: '' },
  downloadNote: { en: 'Version 1.4 · 38 MB', ur: 'ورژن 1.4' },
  updatedAt: null,
});

describe('isValidDownloadUrl', () => {
  it('accepts an empty value (not set yet) and https links', () => {
    expect(isValidDownloadUrl('')).toBe(true);
    expect(isValidDownloadUrl('https://github.com/acme/app/releases/download/v1.4.0/app.apk')).toBe(
      true,
    );
  });

  it('refuses http, script and host-less links, and spaces', () => {
    expect(isValidDownloadUrl('http://example.com/app.apk')).toBe(false);
    expect(isValidDownloadUrl('javascript:alert(1)')).toBe(false);
    expect(isValidDownloadUrl('https://localhost/app.apk')).toBe(false);
    expect(isValidDownloadUrl('https://example.com/my app.apk')).toBe(false);
  });

  it('refuses links longer than the database allows', () => {
    const long = `https://example.com/${'a'.repeat(SITE_LIMITS.downloadUrlMaxLength)}`;
    expect(isValidDownloadUrl(long)).toBe(false);
  });
});

describe('localizedOrEnglish', () => {
  it('uses the locale text, or English while a translation is empty', () => {
    const s = settings('');
    expect(localizedOrEnglish(s.downloadNote, 'ur')).toBe('ورژن 1.4');
    expect(localizedOrEnglish(s.downloadLabel, 'ur')).toBe('Download for Android');
  });
});

describe('resolveDownloadUrl', () => {
  const fallback = 'https://example.com/releases/latest';

  it('follows the staff-set link', () => {
    expect(resolveDownloadUrl(settings('https://cdn.example.com/app.apk'), fallback)).toBe(
      'https://cdn.example.com/app.apk',
    );
  });

  it('falls back when no link is set or settings could not load', () => {
    expect(resolveDownloadUrl(settings(''), fallback)).toBe(fallback);
    expect(resolveDownloadUrl(null, fallback)).toBe(fallback);
  });
});
