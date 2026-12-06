import type { SiteSettings } from '@fitness/core';
import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { AppProviders } from '@/providers/app-providers';
import type { SiteServices } from '@/providers/site-services';

export const makeSiteSettings = (overrides: Partial<SiteSettings> = {}): SiteSettings => ({
  downloadUrl: 'https://downloads.example.com/pulse-1.4.apk',
  downloadLabel: { en: 'Get the APK', ur: 'اے پی کے حاصل کریں' },
  downloadNote: { en: 'Version 1.4 · 38 MB', ur: '' },
  updatedAt: Date.parse('2026-12-01T09:00:00Z'),
  ...overrides,
});

/** Fake services: the settings repository resolves to `settings` (or rejects with `error`). */
export function createFakeSiteServices(
  options: { settings?: SiteSettings | null; error?: Error; fallback?: string } = {},
) {
  const get = jest.fn(async () => {
    if (options.error) throw options.error;
    return options.settings ?? makeSiteSettings();
  });
  return {
    siteSettings: options.settings === null ? null : { get },
    fallbackDownloadUrl: options.fallback ?? '',
    navigate: jest.fn(),
    tracker: { track: jest.fn() },
    get,
  } satisfies SiteServices & { get: jest.Mock };
}

export function renderWithSite(
  ui: ReactElement,
  services: SiteServices = createFakeSiteServices(),
) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return {
    user: userEvent.setup(),
    ...render(
      <AppProviders services={services} queryClient={queryClient}>
        {ui}
      </AppProviders>,
    ),
  };
}
