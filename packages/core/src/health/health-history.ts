import { DEFAULT_DAILY_GOALS } from '../workout/daily-goals';
import type { HealthMetric } from './daily-health';

/** How the person thinks about their health data: the groups the Progress tab shows. */
export const HEALTH_CATEGORIES = ['activity', 'sleep', 'heart', 'body', 'nutrition'] as const;
export type HealthCategory = (typeof HEALTH_CATEGORIES)[number];

/** Units the adapter converts to before anything else sees a value (store metric). */
export type HealthUnit =
  'count' | 'km' | 'kcal' | 'min' | 'kg' | 'percent' | 'bpm' | 'breathsPerMin' | 'mmHg' | 'litres';

/**
 * How one day is summarised from many readings:
 * - `sum`: totals (steps, km, kcal, minutes asleep).
 * - `average`: readings through the day (heart rate, blood oxygen).
 * - `latest`: the last reading counts (weigh-ins, body fat, blood pressure).
 */
export type HealthReduce = 'sum' | 'average' | 'latest';

export interface HealthMetricSpec {
  readonly category: HealthCategory;
  readonly unit: HealthUnit;
  readonly reduce: HealthReduce;
}

export const HEALTH_METRIC_SPEC: Readonly<Record<HealthMetric, HealthMetricSpec>> = {
  steps: { category: 'activity', unit: 'count', reduce: 'sum' },
  distance: { category: 'activity', unit: 'km', reduce: 'sum' },
  activeCalories: { category: 'activity', unit: 'kcal', reduce: 'sum' },
  totalCalories: { category: 'activity', unit: 'kcal', reduce: 'sum' },
  exercise: { category: 'activity', unit: 'min', reduce: 'sum' },
  floors: { category: 'activity', unit: 'count', reduce: 'sum' },
  sleep: { category: 'sleep', unit: 'min', reduce: 'sum' },
  heartRate: { category: 'heart', unit: 'bpm', reduce: 'average' },
  restingHeartRate: { category: 'heart', unit: 'bpm', reduce: 'average' },
  oxygenSaturation: { category: 'heart', unit: 'percent', reduce: 'average' },
  respiratoryRate: { category: 'heart', unit: 'breathsPerMin', reduce: 'average' },
  bloodPressure: { category: 'heart', unit: 'mmHg', reduce: 'latest' },
  weight: { category: 'body', unit: 'kg', reduce: 'latest' },
  bodyFat: { category: 'body', unit: 'percent', reduce: 'latest' },
  nutrition: { category: 'nutrition', unit: 'kcal', reduce: 'sum' },
  hydration: { category: 'nutrition', unit: 'litres', reduce: 'sum' },
};

export const metricsInCategory = (
  category: HealthCategory,
  metrics: readonly HealthMetric[],
): HealthMetric[] => metrics.filter((metric) => HEALTH_METRIC_SPEC[metric].category === category);

export const HISTORY_RANGES = ['week', 'month', 'quarter'] as const;
export type HistoryRange = (typeof HISTORY_RANGES)[number];
export const HISTORY_RANGE_DAYS: Readonly<Record<HistoryRange, number>> = {
  week: 7,
  month: 30,
  quarter: 90,
};
const DAYS_PER_WEEK = 7;
/** Long ranges draw one bar per week so the bars stay readable on a phone. */
export const HISTORY_BUCKET_DAYS: Readonly<Record<HistoryRange, number>> = {
  week: 1,
  month: 1,
  quarter: DAYS_PER_WEEK,
};

/**
 * Days to read for a range: the range itself and the one before it, so the change against the
 * previous week or month can be shown.
 */
export const historyDaysToRead = (range: HistoryRange): number => HISTORY_RANGE_DAYS[range] * 2;

/**
 * One reading, already in the metric's unit. `at` is any moment inside the day it belongs to
 * (the adapter passes the middle of a daily bucket, so daylight-saving shifts cannot move it).
 * `secondary` is the diastolic value of a blood pressure reading.
 */
export interface HealthSample {
  readonly at: number;
  readonly value: number;
  readonly secondary?: number;
}

export type RawHealthHistory = Partial<Record<HealthMetric, readonly HealthSample[]>>;

export interface HealthDayValue {
  readonly dayStart: number;
  readonly value: number | null;
  readonly secondary: number | null;
}

export interface HealthSeriesSummary {
  /** Mean over days with data. For sums this is the daily average. */
  readonly average: number | null;
  readonly total: number | null;
  readonly best: HealthDayValue | null;
  readonly lowest: HealthDayValue | null;
  readonly latest: HealthDayValue | null;
  readonly daysWithData: number;
  /** The same average over the period before, for "up 12% on last week". */
  readonly previousAverage: number | null;
  /** average - previousAverage, or null when either is missing. */
  readonly change: number | null;
}

export interface HealthSeries {
  readonly metric: HealthMetric;
  /** One entry per day of the range, oldest first; value null means no data that day. */
  readonly days: readonly HealthDayValue[];
  readonly summary: HealthSeriesSummary;
}

export type HealthHistory = Partial<Record<HealthMetric, HealthSeries>>;

/** Index of the day containing `at`, or -1 outside the days given (sorted ascending). */
const dayIndex = (dayStarts: readonly number[], endMs: number, at: number): number => {
  if (dayStarts.length === 0 || at < (dayStarts[0] ?? 0) || at >= endMs) return -1;
  let low = 0;
  let high = dayStarts.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if ((dayStarts[mid] ?? 0) <= at) low = mid;
    else high = mid - 1;
  }
  return low;
};

const isUsable = (sample: HealthSample): boolean =>
  Number.isFinite(sample.value) && sample.value > 0;

const reduceDay = (samples: readonly HealthSample[], reduce: HealthReduce) => {
  if (samples.length === 0) return { value: null, secondary: null };
  if (reduce === 'latest') {
    const last = samples.reduce((a, b) => (b.at >= a.at ? b : a));
    return { value: last.value, secondary: last.secondary ?? null };
  }
  const sum = samples.reduce((total, sample) => total + sample.value, 0);
  return { value: reduce === 'sum' ? sum : sum / samples.length, secondary: null };
};

/**
 * Pure: puts readings into local days. `dayStarts` are the local midnights to fill (oldest
 * first); `endMs` closes the last day. Zero and nonsense readings count as no data.
 */
export const bucketByDay = (
  samples: readonly HealthSample[],
  dayStarts: readonly number[],
  endMs: number,
  reduce: HealthReduce,
): HealthDayValue[] => {
  const perDay: HealthSample[][] = dayStarts.map(() => []);
  for (const sample of samples) {
    if (!isUsable(sample)) continue;
    perDay[dayIndex(dayStarts, endMs, sample.at)]?.push(sample);
  }
  return dayStarts.map((dayStart, index) => ({
    dayStart,
    ...reduceDay(perDay[index] ?? [], reduce),
  }));
};

const valuesOf = (days: readonly HealthDayValue[]) =>
  days.filter((day): day is HealthDayValue & { value: number } => day.value !== null);

const mean = (values: readonly number[]): number | null =>
  values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length;

/** Pure: headline numbers for a range, with the previous range for comparison. */
export const summarizeSeries = (
  days: readonly HealthDayValue[],
  previousDays: readonly HealthDayValue[],
): HealthSeriesSummary => {
  const withData = valuesOf(days);
  const average = mean(withData.map((day) => day.value));
  const previousAverage = mean(valuesOf(previousDays).map((day) => day.value));
  const pick = (better: (a: number, b: number) => boolean) =>
    withData.length === 0
      ? null
      : withData.reduce((chosen, day) => (better(day.value, chosen.value) ? day : chosen));
  return {
    average,
    total: withData.length === 0 ? null : withData.reduce((sum, day) => sum + day.value, 0),
    best: pick((a, b) => a > b),
    lowest: pick((a, b) => a < b),
    latest: withData.at(-1) ?? null,
    daysWithData: withData.length,
    previousAverage,
    change: average !== null && previousAverage !== null ? average - previousAverage : null,
  };
};

/**
 * Pure: turns what the adapter read into one series per metric for the range. `dayStarts` holds
 * the previous range followed by this one (see historyDaysToRead), oldest first.
 */
export const toHealthHistory = (
  raw: RawHealthHistory,
  dayStarts: readonly number[],
  endMs: number,
  range: HistoryRange,
): HealthHistory => {
  const rangeDays = HISTORY_RANGE_DAYS[range];
  const history: HealthHistory = {};
  for (const [metric, samples] of Object.entries(raw) as [HealthMetric, HealthSample[]][]) {
    const all = bucketByDay(samples, dayStarts, endMs, HEALTH_METRIC_SPEC[metric].reduce);
    const days = all.slice(-rangeDays);
    const previous = all.slice(0, -rangeDays);
    history[metric] = { metric, days, summary: summarizeSeries(days, previous) };
  }
  return history;
};

/**
 * Pure: groups days into buckets of `size` (oldest first) and averages the days with data, so a
 * weekly bar reads as "a typical day that week". The last bucket may be shorter.
 */
export const groupDays = (days: readonly HealthDayValue[], size: number): HealthDayValue[] => {
  if (size <= 1) return [...days];
  const groups: HealthDayValue[] = [];
  // Anchor on the newest day so the current week is always a full bucket ending today.
  for (let end = days.length; end > 0; end -= size) {
    const chunk = days.slice(Math.max(0, end - size), end);
    const withData = valuesOf(chunk);
    const secondaries = chunk.flatMap((day) => (day.secondary === null ? [] : [day.secondary]));
    groups.unshift({
      dayStart: chunk[0]?.dayStart ?? 0,
      value: mean(withData.map((day) => day.value)),
      secondary: mean(secondaries),
    });
  }
  return groups;
};

export const hasAnyHistory = (history: HealthHistory): boolean =>
  Object.values(history).some((series) => series.summary.daysWithData > 0);

const SLEEP_GOAL_H = 7;
const MINUTES_PER_HOUR = 60;
const SLEEP_GOAL_MIN = SLEEP_GOAL_H * MINUTES_PER_HOUR;
const ML_PER_LITRE = 1000;
/** Daily goals drawn as a line on the charts. Kind defaults; never a target to shame against. */
export const HEALTH_GOALS: Readonly<Partial<Record<HealthMetric, number>>> = {
  steps: DEFAULT_DAILY_GOALS.steps,
  sleep: SLEEP_GOAL_MIN,
  hydration: DEFAULT_DAILY_GOALS.drinkMl / ML_PER_LITRE,
};

/**
 * Daily totals that grow while the person moves. Today's value for each is read once, live,
 * and every screen (Today, Progress, the rings) shows that same reading.
 */
export const LIVE_TODAY_METRICS = [
  'steps',
  'distance',
  'activeCalories',
  'totalCalories',
  'exercise',
  'floors',
] as const satisfies readonly HealthMetric[];

/**
 * Pure: the history with today's readings swapped for the live ones, so a history read a few
 * minutes ago can never disagree with today's tile. Metrics not in `live` are left as they are.
 */
export const withLiveToday = (
  history: RawHealthHistory,
  live: RawHealthHistory,
  todayStartMs: number,
): RawHealthHistory => {
  const merged: RawHealthHistory = { ...history };
  for (const [metric, samples] of Object.entries(live) as [HealthMetric, HealthSample[]][]) {
    const before = (history[metric] ?? []).filter((sample) => sample.at < todayStartMs);
    merged[metric] = [...before, ...samples.filter((sample) => sample.at >= todayStartMs)];
  }
  return merged;
};

/** Pure: today's total per live metric; zero and nonsense readings count as no data. */
export const liveTotals = (live: RawHealthHistory): Partial<Record<HealthMetric, number>> => {
  const totals: Partial<Record<HealthMetric, number>> = {};
  for (const [metric, samples] of Object.entries(live) as [HealthMetric, HealthSample[]][]) {
    const sum = samples.filter(isUsable).reduce((total, sample) => total + sample.value, 0);
    if (sum > 0) totals[metric] = sum;
  }
  return totals;
};

/** Within this share of the usual, a day counts as "about the same". */
const HIGHLIGHT_SAME_SHARE = 0.1;

export interface HealthHighlight {
  readonly metric: HealthMetric;
  readonly direction: 'up' | 'down' | 'same';
  /** Today's value and the average of the earlier days with data in the range. */
  readonly today: number;
  readonly usual: number;
}

/**
 * Pure: one sentence's worth of "what changed" for a daily total, comparing today with the
 * earlier days of the range. null when today has no data or there is nothing earlier to compare.
 */
export const highlightToday = (
  series: HealthSeries | undefined,
  todayStartMs: number,
): HealthHighlight | null => {
  const last = series?.days.at(-1);
  if (!series || !last || last.dayStart !== todayStartMs || last.value === null) return null;
  const usual = mean(valuesOf(series.days.slice(0, -1)).map((day) => day.value));
  if (usual === null || usual === 0) return null;
  const share = (last.value - usual) / usual;
  const direction = Math.abs(share) < HIGHLIGHT_SAME_SHARE ? 'same' : share > 0 ? 'up' : 'down';
  return { metric: series.metric, direction, today: last.value, usual };
};
