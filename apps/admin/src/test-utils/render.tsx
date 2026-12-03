import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { useSessionStore } from '@/features/auth';
import { AppProviders } from '@/providers/app-providers';
import type { Services } from '@/providers/services';
import { useToastStore } from '@/ui';

/** Renders inside the real providers (gate included) with fake repositories. */
export function renderWithServices(ui: ReactElement, services: Services) {
  useSessionStore.setState({ session: { status: 'loading' } });
  useToastStore.setState({ toasts: [] });
  const user = userEvent.setup();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    user,
    queryClient,
    ...render(
      <AppProviders services={services} queryClient={queryClient}>
        {ui}
      </AppProviders>,
    ),
  };
}
