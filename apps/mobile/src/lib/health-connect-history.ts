import type { HealthMetric, HealthSample, RawHealthHistory, TimeWindow } from '@fitness/core';
import {
  aggregateGroupByDuration,
  readRecords,
  type AggregateResult,
  type AggregateResultRecordType,
  type ReadRecordsOptions,
  type RecordResult,
} from 'react-native-health-connect';

/**
 * History reads over react-native-health-connect. Imported only by
 * health-connect-device.android.ts, so the native module is never loaded on other platforms.
 */

const MS_PER_HOUR = 3_600_000;
const HOURS_PER_DAY = 24;
const HALF_DAY_MS = (HOURS_PER_DAY / 2) * MS_PER_HOUR;
/** A night's sleep is read from 6 pm the evening before (matches healthWindows). */
const SLEEP_OFFSET_MS = 6 * MS_PER_HOUR;
const SECONDS_PER_MINUTE = 60;
/** Readings per page, and how many pages at most, for metrics with no daily aggregate. */
const PAGE_SIZE = 1000;
const MAX_PAGES = 10;

const toFilter = ({ startMs, endMs }: TimeWindow): ReadRecordsOptions['timeRangeFilter'] => ({
  operator: 'between',
  startTime: new Date(startMs).toISOString(),
  endTime: new Date(endMs).toISOString(),
});

/**
 * Health Connect's daily aggregates: de-duplicated across every app that shares into it. Each
 * day comes back as one reading at the middle of its bucket, so a daylight-saving hour can never
 * move it into the next day.
 */
async function daily<T extends AggregateResultRecordType>(
  recordType: T,
  window: TimeWindow,
  pick: (result: AggregateResult<T>) => Omit<HealthSample, 'at'>,
): Promise<HealthSample[]> {
  const buckets = await aggregateGroupByDuration({
    recordType,
    timeRangeFilter: toFilter(window),
    timeRangeSlicer: { duration: 'DAYS', length: 1 },
  });
  return buckets
    .filter((bucket) => bucket.result.dataOrigins.length > 0)
    .map((bucket) => ({ at: Date.parse(bucket.startTime) + HALF_DAY_MS, ...pick(bucket.result) }));
}

/** Readings with no aggregate in Health Connect (body fat, blood oxygen, breathing rate). */
async function samples<T extends 'BodyFat' | 'OxygenSaturation' | 'RespiratoryRate'>(
  recordType: T,
  window: TimeWindow,
  pick: (record: RecordResult<T>) => number,
): Promise<HealthSample[]> {
  const out: HealthSample[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await readRecords(recordType, {
      timeRangeFilter: toFilter(window),
      pageSize: PAGE_SIZE,
      ...(pageToken ? { pageToken } : {}),
    });
    for (const record of result.records) {
      out.push({ at: Date.parse(record.time), value: pick(record) });
    }
    pageToken = result.pageToken;
    if (!pageToken) break;
  }
  return out;
}

type Reader = (window: TimeWindow) => Promise<HealthSample[]>;

/** Every reading is converted to the unit in HEALTH_METRIC_SPEC here, and nowhere else. */
const READERS: Readonly<Record<HealthMetric, Reader>> = {
  steps: (w) => daily('Steps', w, (r) => ({ value: r.COUNT_TOTAL })),
  distance: (w) => daily('Distance', w, (r) => ({ value: r.DISTANCE.inKilometers })),
  activeCalories: (w) =>
    daily('ActiveCaloriesBurned', w, (r) => ({ value: r.ACTIVE_CALORIES_TOTAL.inKilocalories })),
  totalCalories: (w) =>
    daily('TotalCaloriesBurned', w, (r) => ({ value: r.ENERGY_TOTAL.inKilocalories })),
  exercise: (w) =>
    daily('ExerciseSession', w, (r) => ({
      value: r.EXERCISE_DURATION_TOTAL.inSeconds / SECONDS_PER_MINUTE,
    })),
  floors: (w) => daily('FloorsClimbed', w, (r) => ({ value: r.FLOORS_CLIMBED_TOTAL })),
  // Nights run 6 pm to 6 pm, so the night before each day lands on that day.
  sleep: ({ startMs, endMs }) =>
    daily('SleepSession', { startMs: startMs - SLEEP_OFFSET_MS, endMs }, (r) => ({
      value: r.SLEEP_DURATION_TOTAL / SECONDS_PER_MINUTE,
    })).then((nights) => nights.map((night) => ({ ...night, at: night.at + SLEEP_OFFSET_MS }))),
  heartRate: (w) => daily('HeartRate', w, (r) => ({ value: r.BPM_AVG })),
  restingHeartRate: (w) => daily('RestingHeartRate', w, (r) => ({ value: r.BPM_AVG })),
  bloodPressure: (w) =>
    daily('BloodPressure', w, (r) => ({
      value: r.SYSTOLIC_AVG.inMillimetersOfMercury,
      secondary: r.DIASTOLIC_AVG.inMillimetersOfMercury,
    })),
  weight: (w) => daily('Weight', w, (r) => ({ value: r.WEIGHT_AVG.inKilograms })),
  nutrition: (w) => daily('Nutrition', w, (r) => ({ value: r.ENERGY_TOTAL.inKilocalories })),
  hydration: (w) => daily('Hydration', w, (r) => ({ value: r.VOLUME_TOTAL.inLiters })),
  bodyFat: (w) => samples('BodyFat', w, (r) => r.percentage),
  oxygenSaturation: (w) => samples('OxygenSaturation', w, (r) => r.percentage),
  respiratoryRate: (w) => samples('RespiratoryRate', w, (r) => r.rate),
};

/**
 * Reads each metric on its own: one that fails (access just removed, an app wrote bad data) is
 * left out so the rest still show. Fails only when every metric failed.
 */
export async function readHealthHistory(
  window: TimeWindow,
  metrics: readonly HealthMetric[],
  onError: (error: unknown) => void,
): Promise<RawHealthHistory> {
  const results = await Promise.allSettled(metrics.map((metric) => READERS[metric](window)));
  const history: RawHealthHistory = {};
  let firstError: unknown = null;
  results.forEach((result, index) => {
    const metric = metrics[index];
    if (!metric) return;
    if (result.status === 'fulfilled') history[metric] = result.value;
    else {
      firstError ??= result.reason;
      onError(result.reason);
    }
  });
  if (metrics.length > 0 && Object.keys(history).length === 0) throw firstError;
  return history;
}
