import type { DailyActivity } from '@fitness/api';

export interface DailySummary {
  total: number;
  /** The busiest day, or null when there were no workouts. */
  busiestDay: string | null;
}

/** Headline for the chart, said in words (the chart is never the only way to read it). */
export function summarizeDaily(daily: readonly DailyActivity[]): DailySummary {
  let total = 0;
  let busiest: DailyActivity | null = null;
  for (const day of daily) {
    total += day.workouts;
    if (day.workouts > 0 && (busiest === null || day.workouts > busiest.workouts)) busiest = day;
  }
  return { total, busiestDay: busiest?.day ?? null };
}
