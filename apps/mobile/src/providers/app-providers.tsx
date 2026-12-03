import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';

import { useSyncEngine } from '@/features/workout-player';
import { initI18n } from '@/lib/i18n';

import { createRepositories } from './create-repositories';
import { createQueryClient } from './query-client';
import { RepositoriesProvider, type Repositories } from './repositories';

interface AppProvidersProps {
  children: ReactNode;
  /** Tests pass fakes; the app uses the real wiring. */
  repositories?: Repositories;
  queryClient?: QueryClient;
}

export function AppProviders({
  children,
  repositories,
  queryClient: injectedClient,
}: AppProvidersProps) {
  const [queryClient] = useState(() => injectedClient ?? createQueryClient());
  const [repos] = useState(() => repositories ?? createRepositories());
  const [i18n] = useState(() => initI18n());
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <RepositoriesProvider value={repos}>
          <SyncEngine />
          {children}
        </RepositoriesProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

function SyncEngine() {
  useSyncEngine();
  return null;
}
