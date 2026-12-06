import { siteCopy, type Locale } from '@fitness/i18n';
import type { ReactNode } from 'react';

import { DownloadButton } from '@/features/download';
import { PageView } from '@/features/tracking';

import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/** Skip link, header, the page's main content and footer. `year` is passed in (pure render). */
export function PageShell({
  locale,
  year,
  children,
}: {
  locale: Locale;
  year: number;
  children: ReactNode;
}) {
  return (
    <div className="page">
      <PageView locale={locale} />
      <a className="skip-link" href="#main">
        {siteCopy[locale].nav.skip}
      </a>
      <SiteHeader
        locale={locale}
        download={<DownloadButton locale={locale} isShort isCompact />}
        menuDownload={<DownloadButton locale={locale} isWide />}
      />
      {children}
      <SiteFooter locale={locale} year={year} />
    </div>
  );
}
