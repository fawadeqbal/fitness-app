import {
  createLocalAuthRepository,
  createSupabaseAuthRepository,
  type AuthRepository,
} from '@/features/auth';
import { createLocalCoachRepository, createSupabaseCoachRepository } from '@/features/coach';
import { createMockPlanRepository } from '@/features/plan';
import {
  createMockGateway,
  createSupabaseWorkoutGateway,
  createWorkoutLogRepository,
  type RemoteWorkoutGateway,
} from '@/features/workout-player';
import { now } from '@/lib/clock';
import { readBackendConfig } from '@/lib/config';
import { newId } from '@/lib/ids';
import { createDeviceStore } from '@/lib/key-value-store';
import { createSupabaseClient } from '@/lib/supabase';

import type { Repositories } from './repositories';

/** Everything the app talks to, chosen once at startup. */
export interface Services {
  auth: AuthRepository;
  /** Data is scoped per user: each account gets its own device store and sync queue. */
  createRepositories: (userId: string) => Repositories;
}

/**
 * Production wiring. With EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY set, sign-in and sync use
 * Supabase; without them the app runs in prototype mode (local user, mock gateway).
 * Plans stay mock until the programs migration lands. The coach answers through the `coach`
 * Edge Function when Supabase is set, and with the on-device rule coach otherwise.
 */
export function createServices(): Services {
  const config = readBackendConfig();
  const client = config ? createSupabaseClient(config) : null;
  const gateway: RemoteWorkoutGateway = client
    ? createSupabaseWorkoutGateway(client)
    : createMockGateway();
  return {
    auth: client ? createSupabaseAuthRepository(client) : createLocalAuthRepository(),
    createRepositories: (userId) => ({
      coach: client
        ? createSupabaseCoachRepository(client)
        : createLocalCoachRepository({
            store: createDeviceStore(`coach-${userId}`),
            clock: now,
            newId,
          }),
      plans: createMockPlanRepository(),
      workoutLog: createWorkoutLogRepository({
        store: createDeviceStore(`workout-log-${userId}`),
        gateway,
        clock: now,
      }),
    }),
  };
}
