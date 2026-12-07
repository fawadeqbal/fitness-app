import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';

import { AuthRepositoryProvider, useAuthListener } from '@/features/auth';
import { Body3DProvider } from '@/features/body3d';
import { initI18n } from '@/lib/i18n';
import { connectQueryNetwork } from '@/lib/query-network';

import { createServices, type Services } from './create-repositories';
import { createQueryClient } from './query-client';
import { UserScope } from './user-scope';

interface AppProvidersProps {
  children: ReactNode;
  /** Tests pass fakes; the app uses the real wiring. */
  services?: Services;
  queryClient?: QueryClient;
}

export function AppProviders({
  children,
  services,
  queryClient: injectedClient,
}: AppProvidersProps) {
  const [queryClient] = useState(() => {
    if (injectedClient) return injectedClient;
    // The app's client follows the phone's signal and focus; tests drive their own.
    connectQueryNetwork();
    return createQueryClient();
  });
  const [resolvedServices] = useState(() => services ?? createServices());
  const [i18n] = useState(() => initI18n());
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <AuthRepositoryProvider value={resolvedServices.auth}>
          <AuthListener />
          <Body3DProvider value={resolvedServices.body3d}>
            <UserScope createRepositories={resolvedServices.createRepositories}>
              {children}
            </UserScope>
          </Body3DProvider>
        </AuthRepositoryProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

function AuthListener() {
  useAuthListener();
  return null;
}
