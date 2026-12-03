import type { WorkoutPlan } from '../workout/types';
import { MAX_SETS, MIN_SETS, type PlanChange } from './coach-rules';

const applyOne = (plan: WorkoutPlan, change: PlanChange): WorkoutPlan => {
  switch (change.kind) {
    case 'scale_volume':
      return {
        ...plan,
        items: plan.items.map((item) => ({
          ...item,
          sets: Math.min(MAX_SETS, Math.max(MIN_SETS, item.sets + change.setsDelta)),
        })),
      };
    case 'shorter_session': {
      if (plan.items.length <= change.maxExercises) return plan;
      const kept = plan.items.slice(0, change.maxExercises);
      const minutes = Math.max(
        1,
        Math.round((plan.estimatedMinutes * kept.length) / plan.items.length),
      );
      return { ...plan, items: kept, estimatedMinutes: minutes };
    }
    case 'adjust_rest':
      return { ...plan, items: plan.items.map((item) => ({ ...item, restSec: change.restSec })) };
  }
};

/** The plan as the person will train it: base plan plus every change they accepted, in order. */
export const applyPlanChanges = (plan: WorkoutPlan, changes: readonly PlanChange[]): WorkoutPlan =>
  changes.reduce(applyOne, plan);
