'use client';

import type { Locale } from '@fitness/i18n';

import { usePageView } from '../hooks/use-page-view';

/** Renders nothing; counts the page view (anonymous, see ADR-007). */
export function PageView({ locale }: { locale: Locale }) {
  usePageView(locale);
  return null;
}
