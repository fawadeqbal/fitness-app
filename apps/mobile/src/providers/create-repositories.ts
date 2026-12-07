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
import { FREE_BODY_MODEL, modelFileName } from '@fitness/body3d';

import {
  bodyModelUrl,
  createBodyModelLoader,
  createPlayerStage,
  createViewerTips,
  type Body3DServices,
} from '@/features/body3d';
import {
  createCachedExerciseRepository,
  createSupabaseExerciseSource,
  type ExerciseRowSource,
} from '@/features/library';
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
  createPlannedEntryCollection,
  createTrainingProfileCollection,
} from '@/features/plan';
import {
  createLocalProRepository,
  createSupabaseProRepository,
  type ProRepository,
} from '@/features/pro';
import { createWeightCollection } from '@/features/progress';
import { createRetentionRepository } from '@/features/retention';
import {
  createMockGateway,
  createSupabaseWorkoutGateway,
  createWorkoutLogRepository,
  type RemoteWorkoutGateway,
} from '@/features/workout-player';
import {
  createNoopAnalytics,
  createPostHogAnalytics,
  readAnalyticsConfig,
  type Analytics,
} from '@/lib/analytics';
import { appVersion } from '@/lib/app-version';
import { now } from '@/lib/clock';
import { readBackendConfig } from '@/lib/config';
import { newId } from '@/lib/ids';
import { createDeviceBodyModelFiles } from '@/lib/body3d/model-files';
import { createDeviceStore, createMemoryStore, type KeyValueStore } from '@/lib/key-value-store';
import type { HealthReader } from '@/lib/health-connect';
import { createDeviceHealthReader } from '@/lib/health-connect-device';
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
  /** The shared 3D body: one model download, one live player. */
  body3d: Body3DServices;
}

/** Without a published model (prototype mode, tests) the 2D body map is the body. */
export function createOfflineBody3D(): Body3DServices {
  return {
    loader: createBodyModelLoader({ files: createDeviceBodyModelFiles(), url: null }),
    stage: createPlayerStage(),
    tips: createViewerTips(createMemoryStore()),
  };
}

export interface RepositoryDependencies {
  userId: string;
  /** One store per user; tests pass memory stores. */
  createStore: (name: string) => KeyValueStore;
  workoutGateway: RemoteWorkoutGateway;
  tableGateway: TableGateway;
  notifier: Notifier;
  health: HealthReader;
  /** Analytics for this account (the id is the distinct id). */
  createAnalytics: (userId: string) => Analytics;
  /** Edge Function coach with a backend; the on-device rule coach without one. */
  createCoach: (store: KeyValueStore) => CoachRepository;
  /** Published exercise rows; null in prototype mode (bundled library only). */
  exerciseSource: ExerciseRowSource | null;
  account: AccountRepository;
  /** The server's plan and payment links; prototype mode is today's app with nothing for sale. */
  pro: ProRepository;
  clock: () => number;
  /** Set in the app: the build version that invalidates saved query caches. Tests leave it out. */
  queryCacheBuster?: string;
}

/** Wires one user's data layer. Shared by the app and the tests, so both run the same code. */
export function buildRepositories({
  userId,
  createStore,
  workoutGateway,
  tableGateway,
  notifier,
  health,
  createAnalytics,
  createCoach,
  exerciseSource,
  account,
  pro,
  clock,
  queryCacheBuster,
}: RepositoryDependencies): Repositories {
  const store = createStore(`user-data-${userId}`);
  const queryCacheStore = createStore(`query-cache-${userId}`);
  const workoutStore = createStore(`workout-log-${userId}`);
  const coachStore = createStore(`coach-${userId}`);
  const deps = { store, gateway: tableGateway, clock };
  const workoutLog = createWorkoutLogRepository({
    store: workoutStore,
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
  const plannedEntries = createPlannedEntryCollection(deps);
  // The library is the same for everyone, so one device cache serves every account.
  const exercises = createCachedExerciseRepository({
    source: exerciseSource,
    store: createStore('exercise-library'),
  });
  return {
    userId,
    coach: createCoach(coachStore),
    plans: createGeneratedPlanRepository({
      profiles: trainingProfiles,
      checkIns,
      entries: plannedEntries,
      exercises: () => exercises.list(),
      clock,
    }),
    trainingProfiles,
    checkIns,
    plannedEntries,
    account,
    pro,
    // The shared exercise library cache holds nobody's data, so it stays.
    eraseDeviceData: () =>
      [store, workoutStore, coachStore, queryCacheStore].forEach((each) => each.clear()),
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
    health,
    retention: createRetentionRepository(store),
    analytics: createAnalytics(userId),
    syncTargets: [
      workoutLog,
      meals,
      water,
      goals,
      weights,
      challengeJoins,
      trainingProfiles,
      checkIns,
      plannedEntries,
    ],
    queryCache:
      queryCacheBuster === undefined ? null : { store: queryCacheStore, buster: queryCacheBuster },
  };
}

/**
 * Production wiring. With EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY set, sign-in and sync use
 * Supabase; without them the app runs in prototype mode (local user, mock gateways).
 * Plans are generated on the device from the person's training profile; the exercise library
 * is read from the admin-published table and cached on the phone. The coach
 * answers through the `coach` Edge Function when Supabase is set, and with the on-device rule
 * coach otherwise.
 */
export function createServices(): Services {
  const config = readBackendConfig();
  const client = config ? createSupabaseClient(config) : null;
  const notifier = createDeviceNotifier();
  const health = createDeviceHealthReader();
  // Analytics need the backend too: prototype mode has one shared local user.
  const analyticsConfig = config ? readAnalyticsConfig() : null;
  const modelUrl = bodyModelUrl(
    config?.supabaseUrl ?? null,
    process.env.EXPO_PUBLIC_BODY_MODEL_URL,
    modelFileName(FREE_BODY_MODEL),
  );
  return {
    body3d: {
      loader: createBodyModelLoader({ files: createDeviceBodyModelFiles(), url: modelUrl }),
      stage: createPlayerStage(),
      tips: createViewerTips(createDeviceStore('body-viewer')),
    },
    auth: client ? createSupabaseAuthRepository(client) : createLocalAuthRepository(),
    createRepositories: (userId) =>
      buildRepositories({
        userId,
        createStore: createDeviceStore,
        workoutGateway: client ? createSupabaseWorkoutGateway(client) : createMockGateway(),
        tableGateway: client ? createSupabaseTableGateway(client) : createMockTableGateway(),
        notifier,
        health,
        createAnalytics: (userId) =>
          analyticsConfig
            ? createPostHogAnalytics({
                config: analyticsConfig,
                distinctId: userId,
                clock: now,
                fetch: (url, init) => globalThis.fetch(url, init),
              })
            : createNoopAnalytics(),
        createCoach: (store) =>
          client
            ? createSupabaseCoachRepository(client)
            : createLocalCoachRepository({ store, clock: now, newId }),
        exerciseSource: client ? createSupabaseExerciseSource(client) : null,
        account: client ? createSupabaseAccountRepository(client) : createLocalAccountRepository(),
        pro: client ? createSupabaseProRepository(client) : createLocalProRepository(),
        clock: now,
        queryCacheBuster: appVersion(),
      }),
  };
}
