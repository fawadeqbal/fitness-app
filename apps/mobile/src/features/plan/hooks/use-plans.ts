import { useQuery } from '@tanstack/react-query';

import { now } from '@/lib/clock';
import { useRepositories } from '@/providers/repositories';

import { planKeys } from './plan-keys';

const ISO_DATE_LENGTH = 10;
const todayKey = (at: number) => new Date(at).toISOString().slice(0, ISO_DATE_LENGTH);

export function useTodayPlan() {
  const { plans } = useRepositories();
  const at = now();
  return useQuery({ queryKey: planKeys.today(todayKey(at)), queryFn: () => plans.getToday(at) });
}

export function usePlan(planId: string) {
  const { plans } = useRepositories();
  return useQuery({ queryKey: planKeys.byId(planId), queryFn: () => plans.getById(planId) });
}
