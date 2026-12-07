/** One weigh-in. `id` is a client UUID, so offline sync is idempotent. */
export interface WeightEntry {
  readonly id: string;
  /** Epoch ms. */
  readonly measuredAt: number;
  readonly weightKg: number;
}

export interface TrendPoint {
  readonly at: number;
  /** What the scale said. */
  readonly weightKg: number;
  /** The smoothed value people should look at: daily water and salt swings fade out. */
  readonly trendKg: number;
}

/** Exponential moving average weight, as in "The Hacker's Diet": 10% of each new reading. */
export const TREND_SMOOTHING = 0.1;
const ONE_DECIMAL = 10;
const round1 = (value: number): number => Math.round(value * ONE_DECIMAL) / ONE_DECIMAL;

export const weightTrend = (
  entries: readonly WeightEntry[],
  smoothing = TREND_SMOOTHING,
): TrendPoint[] => {
  const sorted = [...entries].sort((a, b) => a.measuredAt - b.measuredAt);
  let trend: number | null = null;
  return sorted.map((entry) => {
    trend = trend === null ? entry.weightKg : trend + smoothing * (entry.weightKg - trend);
    return { at: entry.measuredAt, weightKg: entry.weightKg, trendKg: round1(trend) };
  });
};

/** Points measured at or after `since`. */
export const pointsSince = (points: readonly TrendPoint[], since: number): TrendPoint[] =>
  points.filter((point) => point.at >= since);

/** Trend change across the points, or null with fewer than two. Negative means down. */
export const trendChangeKg = (points: readonly TrendPoint[]): number | null => {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || first === last) return null;
  return round1(last.trendKg - first.trendKg);
};

export const latestWeightKg = (entries: readonly WeightEntry[]): number | null =>
  entries.reduce<WeightEntry | null>(
    (latest, entry) => (latest === null || entry.measuredAt > latest.measuredAt ? entry : latest),
    null,
  )?.weightKg ?? null;

/**
 * One weight history from two sources: the person's own log in the app and weigh-ins shared
 * from Health Connect (a smart scale, another app). On a day with a logged entry the log wins,
 * so the same weigh-in is never counted twice; other days keep the imported reading.
 * `dayOf` maps a time to its local day (passed in, so this stays pure).
 */
export const mergeWeighIns = (
  logged: readonly WeightEntry[],
  imported: readonly WeightEntry[],
  dayOf: (at: number) => number,
): WeightEntry[] => {
  const loggedDays = new Set(logged.map((entry) => dayOf(entry.measuredAt)));
  return [...logged, ...imported.filter((entry) => !loggedDays.has(dayOf(entry.measuredAt)))].sort(
    (a, b) => a.measuredAt - b.measuredAt,
  );
};

/** The most recent weigh-in, or null without any. */
export const latestWeighIn = (entries: readonly WeightEntry[]): WeightEntry | null =>
  entries.reduce<WeightEntry | null>(
    (latest, entry) => (latest === null || entry.measuredAt > latest.measuredAt ? entry : latest),
    null,
  );
