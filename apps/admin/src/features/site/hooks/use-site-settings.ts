import type { AppError, SiteSettings } from '@fitness/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { attempt } from '@/lib/app-errors';
import { useServices } from '@/providers/services';

export const siteKeys = {
  all: ['site'] as const,
  settings: () => [...siteKeys.all, 'settings'] as const,
};

export function useSiteSettings() {
  const { siteSettings } = useServices();
  return useQuery<SiteSettings, AppError>({
    queryKey: siteKeys.settings(),
    queryFn: () => attempt(() => siteSettings.get()),
  });
}

/** Saves the link; the overview's activity list shows the audit row, so it refreshes too. */
export function useSaveSiteSettings() {
  const { siteSettings } = useServices();
  const queryClient = useQueryClient();
  return useMutation<SiteSettings, AppError, SiteSettings>({
    mutationFn: (settings) => attempt(() => siteSettings.update(settings)),
    onSuccess: (saved) => queryClient.setQueryData(siteKeys.settings(), saved),
    onSettled: () =>
      queryClient.invalidateQueries({
        predicate: (q) => ['site', 'overview'].includes(String(q.queryKey[0])),
      }),
  });
}
