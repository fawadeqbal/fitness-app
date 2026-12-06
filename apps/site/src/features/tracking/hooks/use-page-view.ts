'use client';

import type { Locale } from '@fitness/i18n';
import { useEffect, useRef } from 'react';

import { useSiteServices } from '@/providers/site-services';

/** Counts one view each time a page is shown. */
export function usePageView(locale: Locale): void {
  const { tracker } = useSiteServices();
  const isSent = useRef(false);

  useEffect(() => {
    // Recording the visit is a side effect of showing the page. The ref keeps React's
    // development double-run from counting it twice.
    if (isSent.current) return;
    isSent.current = true;
    tracker.track('view', locale);
  }, [tracker, locale]);
}
