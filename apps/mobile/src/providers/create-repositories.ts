import { createMockPlanRepository } from '@/features/plan';
import { createMockGateway, createWorkoutLogRepository } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { createDeviceStore } from '@/lib/key-value-store';

import type { Repositories } from './repositories';

/** Production wiring. Prototype phase: plans and the remote gateway are mocks behind real interfaces. */
export function createRepositories(): Repositories {
  return {
    plans: createMockPlanRepository(),
    workoutLog: createWorkoutLogRepository({
      store: createDeviceStore('workout-log'),
      gateway: createMockGateway(),
      clock: now,
    }),
  };
}
