import { createContext, use, type ReactNode } from 'react';

import { createSupabaseAnalyticsRepository, type AnalyticsRepository } from '@/features/analytics';
import { createSupabaseAuthRepository, type AuthRepository } from '@/features/auth';
import {
  createSupabasePlansRepository,
  createSupabaseSubscriptionsRepository,
  type PlansRepository,
  type SubscriptionsRepository,
} from '@/features/billing';
import {
  createSupabaseChallengesRepository,
  type ChallengesRepository,
} from '@/features/challenges';
import { createSupabaseExercisesRepository, type ExercisesRepository } from '@/features/exercises';
import { createSupabaseStatsRepository, type StatsRepository } from '@/features/overview';
import { createSupabaseSiteSettingsRepository, type SiteSettingsRepository } from '@/features/site';
import { createSupabaseTrafficRepository, type TrafficRepository } from '@/features/traffic';
import { createSupabaseUsersRepository, type UsersRepository } from '@/features/users';
import { now } from '@/lib/clock';
import type { BackendConfig } from '@/lib/config';
import { createSupabaseClient } from '@/lib/supabase';

/**
 * Everything the panel talks to, chosen once at startup (dependency injection: hooks use
 * these interfaces, tests pass fakes). Values never change, so context is fine.
 */
export interface Services {
  auth: AuthRepository;
  stats: StatsRepository;
  analytics: AnalyticsRepository;
  traffic: TrafficRepository;
  users: UsersRepository;
  subscriptions: SubscriptionsRepository;
  plans: PlansRepository;
  exercises: ExercisesRepository;
  challenges: ChallengesRepository;
  siteSettings: SiteSettingsRepository;
  clock: () => number;
  newId: () => string;
}

export function createServices(config: BackendConfig): Services {
  const client = createSupabaseClient(config);
  return {
    auth: createSupabaseAuthRepository(client),
    stats: createSupabaseStatsRepository(client),
    analytics: createSupabaseAnalyticsRepository(client),
    traffic: createSupabaseTrafficRepository(client),
    users: createSupabaseUsersRepository(client),
    subscriptions: createSupabaseSubscriptionsRepository(client),
    plans: createSupabasePlansRepository(client),
    exercises: createSupabaseExercisesRepository(client),
    challenges: createSupabaseChallengesRepository(client),
    siteSettings: createSupabaseSiteSettingsRepository(client),
    clock: now,
    newId: () => crypto.randomUUID(),
  };
}

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ value, children }: { value: Services; children: ReactNode }) {
  return <ServicesContext value={value}>{children}</ServicesContext>;
}

export function useServices(): Services {
  const services = use(ServicesContext);
  if (!services) throw new Error('useServices must be used inside <ServicesProvider>');
  return services;
}
