import { createContext, use, type ReactNode } from 'react';

import type { CoachRepository } from '@/features/coach';
import type { PlanRepository } from '@/features/plan';
import type { WorkoutLogRepository } from '@/features/workout-player';

/**
 * Dependency injection for the data layer (rulebook: hooks depend on repository interfaces,
 * tests inject fakes). Values are created once at startup and never change, so context is fine.
 */
export interface Repositories {
  coach: CoachRepository;
  plans: PlanRepository;
  workoutLog: WorkoutLogRepository;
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
