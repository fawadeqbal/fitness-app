import { readSiteConfig } from '../config';
import { otherLocale, pagePath, pageUrl, withBase } from '../routes';
import { pageMetadata, structuredData, toJsonLdScript } from '../seo';
import { fill } from '../text';

const SITE = 'https://pulse.example';

describe('readSiteConfig', () => {
  it('reads the site, backend and fallback link, trimming trailing slashes', () => {
    expect(
      readSiteConfig({
        NEXT_PUBLIC_SITE_URL: 'https://pulse.example/',
        NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co/',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
        NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL: 'https://github.com/x/y/releases/latest',
      }),
    ).toEqual({
      siteUrl: SITE,
      basePath: '',
      backend: { url: 'https://abc.supabase.co', anonKey: 'anon' },
      fallbackDownloadUrl: 'https://github.com/x/y/releases/latest',
    });
  });

  it('takes the base path from a site served under a folder (GitHub Pages)', () => {
    const config = readSiteConfig({ NEXT_PUBLIC_SITE_URL: 'https://me.github.io/fitness-app/' });
    expect(config.siteUrl).toBe('https://me.github.io/fitness-app');
    expect(config.basePath).toBe('/fitness-app');
  });

  it('works without a backend and ignores an unsafe fallback link', () => {
    const config = readSiteConfig({
      NEXT_PUBLIC_DOWNLOAD_FALLBACK_URL: 'http://plain.example/a.apk',
    });
    expect(config.backend).toBeNull();
    expect(config.fallbackDownloadUrl).toBe('');
    expect(config.siteUrl).toBe('http://localhost:3002');
  });

  it('refuses a production build without the site address', () => {
    expect(() => readSiteConfig({ NODE_ENV: 'production' })).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() =>
      readSiteConfig({ NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'ftp://x.y' }),
    ).toThrow();
  });
});

describe('routes and text', () => {
  it('maps pages to trailing-slash paths per language', () => {
    expect(pagePath('en', 'home')).toBe('/');
    expect(pagePath('ur', 'download')).toBe('/ur/download/');
    expect(pageUrl(SITE, 'ur', 'home')).toBe(`${SITE}/ur/`);
    expect(pagePath('ur', 'download', '/fitness-app')).toBe('/fitness-app/ur/download/');
    expect(withBase('/og.png', '/fitness-app')).toBe('/fitness-app/og.png');
    expect(pageUrl('https://me.github.io/fitness-app', 'en', 'download')).toBe(
      'https://me.github.io/fitness-app/download/',
    );
    expect(otherLocale('en')).toBe('ur');
    expect(otherLocale('ur')).toBe('en');
  });

  it('fills placeholders and leaves unknown ones', () => {
    expect(fill('Play {{name}} {{x}}', { name: 'Squat' })).toBe('Play Squat {{x}}');
    expect(fill('© {{year}}', { year: 2026 })).toBe('© 2026');
  });
});

describe('seo', () => {
  it('gives every page a canonical link and both language alternates', () => {
    const meta = pageMetadata('ur', 'home', SITE);
    expect(meta.alternates?.canonical).toBe(`${SITE}/ur/`);
    expect(meta.alternates?.languages).toEqual({
      en: `${SITE}/`,
      ur: `${SITE}/ur/`,
      'x-default': `${SITE}/`,
    });
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.openGraph).toMatchObject({ locale: 'ur_PK', url: `${SITE}/ur/` });
  });

  it('keeps the download and payment return pages out of search results', () => {
    expect(pageMetadata('en', 'download', SITE).robots).toEqual({ index: false, follow: true });
    const back = pageMetadata('ur', 'proReturn', SITE);
    expect(back.robots).toEqual({ index: false, follow: true });
    expect(back.alternates?.canonical).toBe(`${SITE}/ur/pro/done/`);
    expect(back.title).toBe('Pulse Peak پر واپس جائیں');
  });

  it('describes the app, the organisation and every FAQ answer', () => {
    const data = structuredData('en', SITE) as { '@graph': Array<Record<string, unknown>> };
    const types = data['@graph'].map((node) => node['@type']);
    expect(types).toEqual(['Organization', 'WebSite', 'MobileApplication', 'FAQPage']);
    const app = data['@graph'][2];
    expect(app).toMatchObject({ operatingSystem: 'Android', downloadUrl: `${SITE}/download/` });
    const faq = data['@graph'][3] as { mainEntity: unknown[] };
    expect(faq.mainEntity).toHaveLength(7);
  });

  it('cannot close the script tag it is inlined in', () => {
    expect(toJsonLdScript({ text: '</script><script>alert(1)</script>' })).not.toContain(
      '</script>',
    );
  });
});
