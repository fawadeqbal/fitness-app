'use client';

import type { Locale } from '@fitness/i18n';
import { siteCopy } from '@fitness/i18n';

import { pagePath } from '@/lib/routes';
import { ButtonLink, Icon, type ButtonTone } from '@/ui';

import { useDownloadLink } from '../hooks/use-download-link';

/**
 * Every Download button goes to /download/, which resolves the admin-set link at click time,
 * so changing the link in the admin panel never needs a redeploy. The text comes from the
 * admin panel too (`isShort` keeps the header's one-word label).
 */
export function DownloadButton({
  locale,
  tone = 'primary',
  isShort = false,
  isCompact = false,
  isWide = false,
}: {
  locale: Locale;
  tone?: ButtonTone;
  isShort?: boolean;
  isCompact?: boolean;
  isWide?: boolean;
}) {
  const link = useDownloadLink(locale);
  return (
    <ButtonLink
      href={pagePath(locale, 'download')}
      tone={tone}
      isCompact={isCompact}
      isWide={isWide}
    >
      <Icon name="download" />
      {isShort ? siteCopy[locale].download.short : link.label}
    </ButtonLink>
  );
}

/** The line under a Download button, e.g. "Version 1.4 · 38 MB" (set in the admin panel). */
export function DownloadNote({
  locale,
  className,
}: {
  locale: Locale;
  className?: string | undefined;
}) {
  const link = useDownloadLink(locale);
  return <p className={className}>{link.note}</p>;
}
