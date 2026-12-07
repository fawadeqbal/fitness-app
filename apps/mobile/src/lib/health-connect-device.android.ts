import { HEALTH_METRICS, sortMetrics, type HealthMetric, type TimeWindow } from '@fitness/core';
import {
  aggregateRecord,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
  type Permission,
  type RecordType,
  type ReadRecordsOptions,
} from 'react-native-health-connect';
import { Linking } from 'react-native';

import type { HealthAvailability, HealthReader } from './health-connect';
import { readHealthHistory } from './health-connect-history';
import { reportError } from './report-error';

const UPDATE_URL = 'market://details?id=com.google.android.apps.healthdata';

const RECORD_TYPE = {
  steps: 'Steps',
  sleep: 'SleepSession',
  weight: 'Weight',
  distance: 'Distance',
  activeCalories: 'ActiveCaloriesBurned',
  totalCalories: 'TotalCaloriesBurned',
  exercise: 'ExerciseSession',
  floors: 'FloorsClimbed',
  bodyFat: 'BodyFat',
  heartRate: 'HeartRate',
  restingHeartRate: 'RestingHeartRate',
  oxygenSaturation: 'OxygenSaturation',
  respiratoryRate: 'RespiratoryRate',
  bloodPressure: 'BloodPressure',
  nutrition: 'Nutrition',
  hydration: 'Hydration',
} as const satisfies Record<HealthMetric, RecordType>;

const METRIC_BY_RECORD: Readonly<Record<string, HealthMetric>> = Object.fromEntries(
  HEALTH_METRICS.map((metric) => [RECORD_TYPE[metric], metric]),
);

const readPermission = (metric: HealthMetric): Permission => ({
  accessType: 'read',
  recordType: RECORD_TYPE[metric],
});

/** Read permissions only: the app never writes to Health Connect. */
const toMetrics = (permissions: readonly { accessType: string; recordType?: string }[]) =>
  sortMetrics(
    permissions
      .filter((permission) => permission.accessType === 'read' && permission.recordType)
      .map((permission) => METRIC_BY_RECORD[permission.recordType ?? ''] ?? ''),
  );

const between = ({ startMs, endMs }: TimeWindow): ReadRecordsOptions['timeRangeFilter'] => ({
  operator: 'between',
  startTime: new Date(startMs).toISOString(),
  endTime: new Date(endMs).toISOString(),
});

/** Health Connect's aggregate: de-duplicated across every app that shares into it. */
async function readSteps(window: TimeWindow): Promise<number | null> {
  const result = await aggregateRecord({ recordType: 'Steps', timeRangeFilter: between(window) });
  return result.dataOrigins.length > 0 ? result.COUNT_TOTAL : null;
}

async function readSleepSeconds(window: TimeWindow): Promise<number | null> {
  const result = await aggregateRecord({
    recordType: 'SleepSession',
    timeRangeFilter: between(window),
  });
  return result.dataOrigins.length > 0 ? result.SLEEP_DURATION_TOTAL : null;
}

async function readLatestWeightKg(window: TimeWindow): Promise<number | null> {
  const { records } = await readRecords('Weight', {
    timeRangeFilter: between(window),
    ascendingOrder: false,
    pageSize: 1,
  });
  return records[0]?.weight.inKilograms ?? null;
}

/** The real reader, over react-native-health-connect. Android only (Metro picks this file). */
export function createDeviceHealthReader(): HealthReader {
  let ready: Promise<boolean> | null = null;
  const ensureReady = async () => {
    ready ??= initialize();
    if (!(await ready)) throw new Error('Health Connect did not start');
  };
  return {
    async availability(): Promise<HealthAvailability> {
      const status = await getSdkStatus();
      if (status === SdkAvailabilityStatus.SDK_AVAILABLE) return 'available';
      if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
        return 'needsUpdate';
      }
      return 'unavailable';
    },
    async grantedMetrics() {
      await ensureReady();
      return toMetrics(await getGrantedPermissions());
    },
    async requestAccess(metrics) {
      await ensureReady();
      return toMetrics(await requestPermission(metrics.map(readPermission)));
    },
    async readDay(windows, metrics) {
      await ensureReady();
      const [steps, sleepSeconds, weightKg] = await Promise.all([
        metrics.includes('steps') ? readSteps(windows.steps) : null,
        metrics.includes('sleep') ? readSleepSeconds(windows.sleep) : null,
        metrics.includes('weight') ? readLatestWeightKg(windows.weight) : null,
      ]);
      return { steps, sleepSeconds, weightKg };
    },
    async readHistory(window, metrics) {
      await ensureReady();
      return readHealthHistory(window, metrics, reportError);
    },
    openSettings() {
      // An outdated Health Connect is updated from its Play Store page, not its settings.
      getSdkStatus()
        .then((status) =>
          status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED
            ? Linking.openURL(UPDATE_URL)
            : openHealthConnectSettings(),
        )
        .catch(reportError);
    },
  };
}
