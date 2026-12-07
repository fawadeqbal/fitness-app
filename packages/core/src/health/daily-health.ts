import { MS_PER_DAY } from '../progress/daily';

/**
 * Everything the app may read from the phone's health hub (Health Connect on Android), in the
 * order it is asked for and shown. Read only, shown on the device, never synced or logged.
 */
export const HEALTH_METRICS = [
  'steps',
  'sleep',
  'weight',
  'distance',
  'activeCalories',
  'totalCalories',
  'exercise',
  'floors',
  'bodyFat',
  'heartRate',
  'restingHeartRate',
  'oxygenSaturation',
  'respiratoryRate',
  'bloodPressure',
  'nutrition',
  'hydration',
] as const;
export type HealthMetric = (typeof HEALTH_METRICS)[number];

/** The three metrics the Today summary shows for one day. */
export const DAY_METRICS = ['steps', 'sleep', 'weight'] as const satisfies readonly HealthMetric[];
export type DayMetric = (typeof DAY_METRICS)[number];

/** A span of time in epoch ms, start inclusive. */
export interface TimeWindow {
  readonly startMs: number;
  readonly endMs: number;
}

/** Where each metric is read from for one day. */
export interface HealthWindows {
  /** Midnight to now. */
  readonly steps: TimeWindow;
  /** Last night: 6 pm the evening before to noon. */
  readonly sleep: TimeWindow;
  /** The latest weigh-in in the last few weeks. */
  readonly weight: TimeWindow;
}

/** What the adapter read. null means no data (or the person did not share that metric). */
export interface RawHealthDay {
  readonly steps: number | null;
  readonly sleepSeconds: number | null;
  readonly weightKg: number | null;
}

export interface HealthDay {
  readonly steps: number | null;
  readonly sleepMin: number | null;
  readonly weightKg: number | null;
}

const MS_PER_HOUR = 3_600_000;
/** Sleep that starts after 6 pm counts towards the next morning. */
const SLEEP_WINDOW_BEFORE_MIDNIGHT_H = 6;
/** ...and sleep that ends by noon (late sleepers, night-shift naps). */
const SLEEP_WINDOW_AFTER_MIDNIGHT_H = 12;
/** How far back the latest weigh-in may be and still show. */
export const WEIGHT_LOOKBACK_DAYS = 30;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const ONE_DECIMAL = 10;

/** Pure: pass the start of the local day and the current time (both epoch ms). */
export const healthWindows = (dayStartMs: number, nowMs: number): HealthWindows => ({
  steps: { startMs: dayStartMs, endMs: Math.max(dayStartMs, nowMs) },
  sleep: {
    startMs: dayStartMs - SLEEP_WINDOW_BEFORE_MIDNIGHT_H * MS_PER_HOUR,
    endMs: dayStartMs + SLEEP_WINDOW_AFTER_MIDNIGHT_H * MS_PER_HOUR,
  },
  weight: { startMs: nowMs - WEIGHT_LOOKBACK_DAYS * MS_PER_DAY, endMs: nowMs },
});

const positiveOrNull = (value: number | null): number | null =>
  value !== null && Number.isFinite(value) && value > 0 ? value : null;

/** Rounds what was read into what the app shows; zero and nonsense become "no data". */
export const toHealthDay = (raw: RawHealthDay): HealthDay => {
  const steps = positiveOrNull(raw.steps);
  const sleepSeconds = positiveOrNull(raw.sleepSeconds);
  const weightKg = positiveOrNull(raw.weightKg);
  return {
    steps: steps === null ? null : Math.round(steps),
    sleepMin: sleepSeconds === null ? null : Math.round(sleepSeconds / SECONDS_PER_MINUTE),
    weightKg: weightKg === null ? null : Math.round(weightKg * ONE_DECIMAL) / ONE_DECIMAL,
  };
};

/** 452 minutes -> { hours: 7, minutes: 32 }. */
export const splitMinutes = (totalMin: number): { hours: number; minutes: number } => {
  const safe = Math.max(0, Math.round(totalMin));
  return { hours: Math.floor(safe / MINUTES_PER_HOUR), minutes: safe % MINUTES_PER_HOUR };
};

/**
 * Today in one read: steps and the other running totals (one live read shared by every screen),
 * last night's sleep and the latest weigh-in. `totals` is keyed by metric, in its unit.
 */
export interface HealthToday extends HealthDay {
  readonly totals: Partial<Record<HealthMetric, number>>;
}

/** Pure: `totals` from liveTotals and `day` from the adapter's day read. */
export const toHealthToday = (
  totals: Partial<Record<HealthMetric, number>>,
  day: RawHealthDay,
): HealthToday => ({
  ...toHealthDay({ ...day, steps: totals.steps ?? null }),
  totals,
});

export const hasAnyHealthData = (day: HealthDay): boolean =>
  day.steps !== null || day.sleepMin !== null || day.weightKg !== null;

/** Keeps the canonical order and drops anything unknown or repeated. */
export const sortMetrics = (metrics: readonly string[]): HealthMetric[] =>
  HEALTH_METRICS.filter((metric) => metrics.includes(metric));
