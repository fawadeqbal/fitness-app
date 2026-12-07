import { latestWeighIn, mergeWeighIns, type HealthMetric, type WeightEntry } from '@fitness/core';

import { useHealthAccess, useHealthHistory } from '@/features/health';
import { startOfLocalDay } from '@/lib/day';

import { useWeights } from './use-weights';

const NO_METRICS: readonly HealthMetric[] = [];
const BODY_METRICS: readonly HealthMetric[] = ['weight', 'bodyFat'];

/**
 * Every weigh-in the person has: their own log plus Health Connect's (a smart scale, another
 * app), so Today and Progress show one weight. Health Connect's history reaches about six months
 * back; the log goes further.
 */
export function useBodyWeights() {
  const logged = useWeights();
  const access = useHealthAccess();
  const granted = access.data?.availability === 'available' ? access.data.granted : NO_METRICS;
  const shared = BODY_METRICS.filter((metric) => granted.includes(metric));
  const history = useHealthHistory('quarter', shared);
  const imported: WeightEntry[] = (history.data?.weight?.days ?? []).flatMap((day) =>
    day.value === null
      ? []
      : [{ id: `health-${day.dayStart}`, measuredAt: day.dayStart, weightKg: day.value }],
  );
  return {
    ...logged,
    data: logged.data ? mergeWeighIns(logged.data, imported, startOfLocalDay) : undefined,
    /** The latest body fat reading shared from Health Connect, or undefined. */
    bodyFatPercent: history.data?.bodyFat?.summary.latest?.value ?? undefined,
  };
}

/** The newest weigh-in from either source, or null. */
export function useLatestBodyWeight(): WeightEntry | null {
  return latestWeighIn(useBodyWeights().data ?? []);
}
