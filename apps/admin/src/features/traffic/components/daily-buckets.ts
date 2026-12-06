import type { AdminTraffic } from '@fitness/api';

type Day = AdminTraffic['daily'][number];

export interface DayBucket {
  /** First day in the bucket (YYYY-MM-DD): the bar's label. */
  start: string;
  visitors: number;
}

/** Keeps the chart readable: 7 days stay daily, longer periods group days into at most `maxBars` bars. */
export function bucketDays(daily: readonly Day[], maxBars: number): DayBucket[] {
  const size = Math.max(1, Math.ceil(daily.length / maxBars));
  const buckets: DayBucket[] = [];
  for (let index = 0; index < daily.length; index += size) {
    const slice = daily.slice(index, index + size);
    buckets.push({
      start: slice[0]?.day ?? '',
      visitors: slice.reduce((sum, day) => sum + day.visitors, 0),
    });
  }
  return buckets;
}

export interface DailyTotals {
  visitors: number;
  /** The day with the most visitors, or null when there were none. */
  busiestDay: string | null;
}

export function summarizeVisitors(daily: readonly Day[]): DailyTotals {
  let visitors = 0;
  let busiest: Day | null = null;
  for (const day of daily) {
    visitors += day.visitors;
    if (day.visitors > 0 && (busiest === null || day.visitors > busiest.visitors)) busiest = day;
  }
  return { visitors, busiestDay: busiest?.day ?? null };
}

/** part / whole, or 0 when there is nobody to divide by. */
export const ratio = (part: number, whole: number): number => (whole > 0 ? part / whole : 0);
