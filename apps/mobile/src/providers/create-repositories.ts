import {
  createLocalAuthRepository,
  createSupabaseAuthRepository,
  type AuthRepository,
} from '@/features/auth';
import {
  createLocalCoachRepository,
  createSupabaseCoachRepository,
  type CoachRepository,
} from '@/features/coach';
import { createBundledExerciseRepository } from '@/features/library';
import {
  createChallengeJoinCollection,
  createReminderRepository,
  createStarterChallengeRepository,
} from '@/features/motivation';
import {
  createGoalCollection,
  createLocalFoodRepository,
  createMealCollection,
  createWaterCollection,
} from '@/features/nutrition';
import {
  createCheckInCollection,
  createGeneratedPlanRepository,
  createTrainingProfileCollection,
} from '@/features/plan';
import { createWeightCollection } from '@/features/progress';
import {
  createMockGateway,
  createSupabaseWorkoutGateway,
  createWorkoutLogRepository,
  type RemoteWorkoutGateway,
} from '@/features/workout-player';
import { now } from '@/lib/clock';
import { readBackendConfig } from '@/lib/config';
import { newId } from '@/lib/ids';
import { createDeviceStore, type KeyValueStore } from '@/lib/key-value-store';
import { createDeviceNotifier, type Notifier } from '@/lib/notifications';
import {
  createLocalAccountRepository,
  createSupabaseAccountRepository,
  type AccountRepository,
} from '@/lib/account';
import { createSupabaseClient } from '@/lib/supabase';
import { createSupabaseTableGateway } from '@/lib/supabase-table-gateway';
import { createMockTableGateway, type TableGateway } from '@/lib/table-gateway';

import type { Repositories } from './repositories';

/** Everything the app talks to, chosen once at startup. */
export interface Services {
  auth: AuthRepository;
  /** Data is scoped per user: each account gets its own device store and sync queues. */
  createRepositories: (userId: string) => Repositories;
}

export interface RepositoryDependencies {
  userId: string;
  /** One store per user; tests pass memory stores. */
  createStore: (name: string) => KeyValueStore;
  workoutGateway: RemoteWorkoutGateway;
  tableGateway: TableGateway;
  notifier: Notifier;
  /** Edge Function coach with a backend; the on-device rule coach without one. */
  createCoach: (store: KeyValueStore) => CoachRepository;
  account: AccountRepository;
  clock: () => number;
}

/** Wires one user's data layer. Shared by the app and the tests, so both run the same code. */
export function buildRepositories({
  userId,
  createStore,
  workoutGateway,
  tableGateway,
  notifier,
  createCoach,
  account,
  clock,
}: RepositoryDependencies): Repositories {
  const store = createStore(`user-data-${userId}`);
  const deps = { store, gateway: tableGateway, clock };
  const workoutLog = createWorkoutLogRepository({
    store: createStore(`workout-log-${userId}`),
    gateway: workoutGateway,
    clock,
  });
  const meals = createMealCollection(deps);
  const water = createWaterCollection(deps);
  const goals = createGoalCollection(deps);
  const weights = createWeightCollection(deps);
  const challengeJoins = createChallengeJoinCollection(deps);
  const trainingProfiles = createTrainingProfileCollection(deps);
  const checkIns = createCheckInCollection(deps);
  const exercises = createBundledExerciseRepository();
  return {
    userId,
    coach: createCoach(createStore(`coach-${userId}`)),
    plans: createGeneratedPlanRepository({
      profiles: trainingProfiles,
      checkIns,
      exercises: () => exercises.list(),
      clock,
    }),
    trainingProfiles,
    checkIns,
    account,
    workoutLog,
    meals,
    water,
    goals,
    foods: createLocalFoodRepository(),
    weights,
    exercises,
    challenges: createStarterChallengeRepository(clock),
    challengeJoins,
    reminders: createReminderRepository(store),
    notifier,
    syncTargets: [
      workoutLog,
      meals,
      water,
      goals,
      weights,
      challengeJoins,
      trainingProfiles,
      checkIns,
    ],
  };
}

/**
 * Production wiring. With EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY set, sign-in and sync use
 * Supabase; without them the app runs in prototype mode (local user, mock gateways).
 * Plans are generated on the device from the person's training profile; the exercise library
 * stays bundled until the admin-managed table is wired in. The coach
 * answers through the `coach` Edge Function when Supabase is set, and with the on-device rule
 * coach otherwise.
 */
export function createServices(): Services {
  const config = readBackendConfig();
  const client = config ? createSupabaseClient(config) : null;
  const notifier = createDeviceNotifier();
  return {
    auth: client ? createSupabaseAuthRepository(client) : createLocalAuthRepository(),
    createRepositories: (userId) =>
      buildRepositories({
        userId,
        createStore: createDeviceStore,
        workoutGateway: client ? createSupabaseWorkoutGateway(client) : createMockGateway(),
        tableGateway: client ? createSupabaseTableGateway(client) : createMockTableGateway(),
        notifier,
        createCoach: (store) =>
          client
            ? createSupabaseCoachRepository(client)
            : createLocalCoachRepository({ store, clock: now, newId }),
        account: client ? createSupabaseAccountRepository(client) : createLocalAccountRepository(),
        clock: now,
      }),
  };
}
