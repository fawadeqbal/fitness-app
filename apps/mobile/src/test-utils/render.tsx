import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { createMockPlanRepository, FULL_BODY_B } from '@/features/plan';
import {
  createMockGateway,
  createWorkoutLogRepository,
  type RemoteWorkoutGateway,
} from '@/features/workout-player';
import { createMemoryStore } from '@/lib/key-value-store';
import { AppProviders } from '@/providers/app-providers';
import type { Repositories } from '@/providers/repositories';

export function createTestRepositories(
  overrides: Partial<Repositories> & { gateway?: RemoteWorkoutGateway } = {},
): Repositories {
  return {
    plans: overrides.plans ?? createMockPlanRepository([FULL_BODY_B]),
    workoutLog:
      overrides.workoutLog ??
      createWorkoutLogRepository({
        store: createMemoryStore(),
        gateway: overrides.gateway ?? createMockGateway(),
        clock: Date.now,
      }),
  };
}

/** Renders with the real providers (i18n, TanStack Query, sync engine) and injected fake repositories. */
export function renderWithApp(
  ui: ReactElement,
  repositories: Repositories = createTestRepositories(),
) {
  // No garbage-collection timers, so Jest exits cleanly; no retries, so error states show at once.
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity, retry: false } },
  });
  return render(
    <AppProviders repositories={repositories} queryClient={queryClient}>
      {ui}
    </AppProviders>,
  );
}
