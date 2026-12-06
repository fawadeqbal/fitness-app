'use client';

import { createContext, use, type ReactNode } from 'react';

import { createRestSiteSettingsRepository, type SiteSettingsRepository } from '@/features/download';
import { createBeaconTracker, noopTracker, type VisitTracker } from '@/features/tracking';
import type { SiteConfig } from '@/lib/config';

/**
 * What the site talks to, chosen once (dependency injection: hooks use these interfaces,
 * tests pass fakes). Null repositories mean the backend is not configured.
 */
export interface SiteServices {
  siteSettings: SiteSettingsRepository | null;
  fallbackDownloadUrl: string;
  /** Leaves the page for a URL (the APK). Injected so tests never navigate. */
  navigate: (url: string) => void;
  /** Anonymous visit counter (ADR-007); a no-op without a backend. */
  tracker: VisitTracker;
}

export function createSiteServices(config: SiteConfig): SiteServices {
  return {
    siteSettings: config.backend ? createRestSiteSettingsRepository(config.backend) : null,
    fallbackDownloadUrl: config.fallbackDownloadUrl,
    navigate: (url) => window.location.assign(url),
    tracker: config.backend ? createBeaconTracker(config.backend) : noopTracker,
  };
}

const SiteServicesContext = createContext<SiteServices | null>(null);

export function SiteServicesProvider({
  value,
  children,
}: {
  value: SiteServices;
  children: ReactNode;
}) {
  return <SiteServicesContext value={value}>{children}</SiteServicesContext>;
}

export function useSiteServices(): SiteServices {
  const services = use(SiteServicesContext);
  if (!services) throw new Error('useSiteServices must be used inside <SiteServicesProvider>');
  return services;
}
