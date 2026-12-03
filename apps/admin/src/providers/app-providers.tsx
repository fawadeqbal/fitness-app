'use client';

import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';

import { AdminGate, CenteredCard, useAuthListener } from '@/features/auth';
import { useLocaleStore } from '@/features/shell';
import { readBackendConfig } from '@/lib/config';
import { applyLocale, browserLocale, initI18n } from '@/lib/i18n';
import { ToastHost } from '@/ui';

import { createQueryClient } from './query-client';
import { createServices, ServicesProvider, type Services } from './services';

const i18n = initI18n();

function LocaleSync() {
  const locale = useLocaleStore((state) => state.locale);
  // Writing lang/dir on <html> is a DOM side effect, so it lives in an effect.
  useEffect(() => applyLocale(locale ?? browserLocale()), [locale]);
  return null;
}

function AuthListener() {
  useAuthListener();
  return null;
}

function SetupScreen() {
  const { t } = useTranslation();
  return <CenteredCard title={t('setup.title')} body={t('setup.body')} />;
}

/** Root of the client app: i18n, services, server cache, auth gate and toasts. */
interface AppProvidersProps {
  children: ReactNode;
  /** Injected by tests; production reads the Supabase config. */
  services?: Services;
  queryClient?: QueryClient;
}

export function AppProviders({
  children,
  services,
  queryClient: injectedClient,
}: AppProvidersProps) {
  const [resolved] = useState<Services | null>(() => {
    if (services) return services;
    const config = readBackendConfig();
    return config ? createServices(config) : null;
  });
  const [queryClient] = useState(() => injectedClient ?? createQueryClient());

  return (
    <I18nextProvider i18n={i18n}>
      <LocaleSync />
      {resolved ? (
        <ServicesProvider value={resolved}>
          <QueryClientProvider client={queryClient}>
            <AuthListener />
            <AdminGate>{children}</AdminGate>
            <ToastHost />
          </QueryClientProvider>
        </ServicesProvider>
      ) : (
        <SetupScreen />
      )}
    </I18nextProvider>
  );
}
