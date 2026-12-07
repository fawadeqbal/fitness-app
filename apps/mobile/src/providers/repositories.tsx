import { createContext, use, type ReactNode } from 'react';

import type { CoachRepository } from '@/features/coach';
import type { ExerciseRepository } from '@/features/library';
import type {
  ChallengeJoinCollection,
  ChallengeRepository,
  ReminderRepository,
} from '@/features/motivation';
import type {
  FoodRepository,
  GoalCollection,
  MealCollection,
  WaterCollection,
} from '@/features/nutrition';
import type {
  CheckInCollection,
  PlannedEntryCollection,
  PlanRepository,
  TrainingProfileCollection,
} from '@/features/plan';
import type { WeightCollection } from '@/features/progress';
import type { WorkoutLogRepository } from '@/features/workout-player';
import type { AccountRepository } from '@/lib/account';
import type { HealthReader } from '@/lib/health-connect';
import type { Notifier } from '@/lib/notifications';
import type { SyncTarget } from '@/lib/sync-target';

/**
 * Dependency injection for the data layer (rulebook: hooks depend on repository interfaces,
 * tests inject fakes). Values are created once per signed-in user and never change.
 */
export interface Repositories {
  /** The signed-in user's id (owner of single-row settings such as nutrition goals). */
  userId: string;
  coach: CoachRepository;
  plans: PlanRepository;
  trainingProfiles: TrainingProfileCollection;
  checkIns: CheckInCollection;
  /** The weekly calendar: workouts the person built and other activities. */
  plannedEntries: PlannedEntryCollection;
  /** Deletes the signed-in account and everything in it (server side). */
  account: AccountRepository;
  workoutLog: WorkoutLogRepository;
  meals: MealCollection;
  water: WaterCollection;
  goals: GoalCollection;
  foods: FoodRepository;
  weights: WeightCollection;
  exercises: ExerciseRepository;
  challenges: ChallengeRepository;
  challengeJoins: ChallengeJoinCollection;
  reminders: ReminderRepository;
  notifier: Notifier;
  /** Steps, sleep and weight from Health Connect: read only, on the device. */
  health: HealthReader;
  /** Everything with an offline queue, synced together. */
  syncTargets: readonly SyncTarget[];
}

const RepositoriesContext = createContext<Repositories | null>(null);

export function RepositoriesProvider({
  value,
  children,
}: {
  value: Repositories;
  children: ReactNode;
}) {
  return <RepositoriesContext value={value}>{children}</RepositoriesContext>;
}

export function useRepositories(): Repositories {
  const repositories = use(RepositoriesContext);
  if (!repositories) throw new Error('useRepositories must be used inside <RepositoriesProvider>');
  return repositories;
}
