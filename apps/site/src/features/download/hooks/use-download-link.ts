import { localizedOrEnglish, resolveDownloadUrl, type SiteSettings } from '@fitness/core';
import { siteCopy, type Locale } from '@fitness/i18n';
import { useQuery } from '@tanstack/react-query';

import { useSiteServices } from '@/providers/site-services';

const FIVE_MINUTES_MS = 5 * 60 * 1000;

export const downloadKeys = {
  all: ['download'] as const,
  settings: () => [...downloadKeys.all, 'settings'] as const,
};

/** The admin-set settings, or null when the backend is not configured. */
function useSiteSettings() {
  const { siteSettings } = useSiteServices();
  return useQuery<SiteSettings | null>({
    queryKey: downloadKeys.settings(),
    queryFn: () => (siteSettings ? siteSettings.get() : Promise.resolve(null)),
    staleTime: FIVE_MINUTES_MS,
    retry: 1,
  });
}

export interface DownloadLink {
  /** '' when there is nothing to download yet. */
  url: string;
  label: string;
  note: string;
  /** True until the admin-set link has loaded or failed (then the fallback is used). */
  isResolving: boolean;
  retry: () => void;
}

/** What every Download button shows and where it points, in the page's language. */
export function useDownloadLink(locale: Locale): DownloadLink {
  const { fallbackDownloadUrl } = useSiteServices();
  const settings = useSiteSettings();
  const copy = siteCopy[locale].download;
  const data = settings.data ?? null;
  return {
    url: resolveDownloadUrl(data, fallbackDownloadUrl),
    label: data?.downloadLabel[locale].trim() || copy.label,
    note: (data && localizedOrEnglish(data.downloadNote, locale)) || copy.note,
    isResolving: settings.isPending,
    retry: () => void settings.refetch(),
  };
}
