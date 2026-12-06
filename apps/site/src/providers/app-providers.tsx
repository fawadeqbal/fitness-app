'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { siteConfig } from '@/lib/config';

import { createSiteServices, SiteServicesProvider, type SiteServices } from './site-services';

/** Client providers. Pages are static HTML; only the download link and the visit counter talk to the backend. */
export function AppProviders({
  services,
  queryClient,
  children,
}: {
  services?: SiteServices;
  queryClient?: QueryClient;
  children: ReactNode;
}) {
  const [client] = useState(
    () =>
      queryClient ??
      new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } }),
  );
  const [value] = useState(() => services ?? createSiteServices(siteConfig));
  return (
    <QueryClientProvider client={client}>
      <SiteServicesProvider value={value}>{children}</SiteServicesProvider>
    </QueryClientProvider>
  );
}
