import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import {
  createLocalAuthRepository,
  LOCAL_USER,
  useSessionStore,
  type AuthRepository,
} from '@/features/auth';
import { createLocalCoachRepository } from '@/features/coach';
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
    coach:
      overrides.coach ??
      createLocalCoachRepository({
        store: createMemoryStore(),
        clock: Date.now,
        newId: () => globalThis.crypto.randomUUID(),
      }),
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

interface RenderOptions {
  /** Defaults to the local (prototype) auth, already signed in. */
  auth?: AuthRepository;
  createRepositories?: (userId: string) => Repositories;
}

/** Renders with the real providers (i18n, TanStack Query, auth, sync engine) and injected fakes. */
export function renderWithApp(
  ui: ReactElement,
  repositories: Repositories = createTestRepositories(),
  { auth, createRepositories = () => repositories }: RenderOptions = {},
) {
  // With the default local auth, screens start signed in, as they do in the app once they mount.
  useSessionStore.getState().setUser(auth ? null : LOCAL_USER);
  // No garbage-collection timers, so Jest exits cleanly; no retries, so error states show at once.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { gcTime: Infinity, retry: false },
      mutations: { gcTime: Infinity, retry: false },
    },
  });
  return render(
    <AppProviders
      services={{ auth: auth ?? createLocalAuthRepository(), createRepositories }}
      queryClient={queryClient}
    >
      {ui}
    </AppProviders>,
  );
}
