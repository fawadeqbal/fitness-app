import { isRtl, type Locale } from '@fitness/i18n';
import type { ReactNode } from 'react';

import { siteThemeCss, themeBootScript } from '@/styles/theme-css';

import { AppProviders } from './app-providers';

/**
 * The <html> of every page. Each language has its own root layout (route groups), so the
 * static HTML already carries the right `lang` and `dir` for search engines and screen readers.
 */
export function SiteDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // The boot script may set data-theme before React hydrates.
    <html lang={locale} dir={isRtl(locale) ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: siteThemeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
