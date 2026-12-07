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
import { createLocalProRepository } from '@/features/pro';
import { createMockGateway, type RemoteWorkoutGateway } from '@/features/workout-player';
import { createLocalAccountRepository } from '@/lib/account';
import { createNoopAnalytics } from '@/lib/analytics';
import { createMemoryStore } from '@/lib/key-value-store';
import { createUnavailableHealthReader } from '@/lib/health-connect';
import { createMemoryNotifier } from '@/lib/notifications';
import { createMockTableGateway, type TableGateway } from '@/lib/table-gateway';
import { AppProviders } from '@/providers/app-providers';
import { buildRepositories, createOfflineBody3D } from '@/providers/create-repositories';
import type { Repositories } from '@/providers/repositories';

export function createTestRepositories(
  overrides: Partial<Repositories> & {
    gateway?: RemoteWorkoutGateway;
    tableGateway?: TableGateway;
  } = {},
): Repositories {
  const { gateway, tableGateway, ...rest } = overrides;
  const base = buildRepositories({
    userId: LOCAL_USER.id,
    createStore: () => createMemoryStore(),
    workoutGateway: gateway ?? createMockGateway(),
    tableGateway: tableGateway ?? createMockTableGateway(),
    notifier: createMemoryNotifier(),
    health: createUnavailableHealthReader(),
    createAnalytics: () => createNoopAnalytics(),
    createCoach: (store) =>
      createLocalCoachRepository({
        store,
        clock: Date.now,
        newId: () => globalThis.crypto.randomUUID(),
      }),
    exerciseSource: null,
    account: createLocalAccountRepository(),
    pro: createLocalProRepository(),
    clock: Date.now,
  });
  const merged = { ...base, plans: createMockPlanRepository([FULL_BODY_B]), ...rest };
  // Keep sync in step with an injected workout log.
  return {
    ...merged,
    syncTargets: [merged.workoutLog, ...base.syncTargets.filter((t) => t !== base.workoutLog)],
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
  // Offline first, as in the app: reads try the device even without signal.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { gcTime: Infinity, retry: false, networkMode: 'offlineFirst' },
      mutations: { gcTime: Infinity, retry: false },
    },
  });
  return render(
    <AppProviders
      services={{
        auth: auth ?? createLocalAuthRepository(),
        createRepositories,
        body3d: createOfflineBody3D(),
      }}
      queryClient={queryClient}
    >
      {ui}
    </AppProviders>,
  );
}
