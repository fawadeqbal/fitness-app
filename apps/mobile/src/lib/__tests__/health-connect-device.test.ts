import { healthWindows } from '@fitness/core';
import * as HealthConnect from 'react-native-health-connect';
import { Linking } from 'react-native';

import { createDeviceHealthReader } from '../health-connect-device.android';

jest.mock('react-native-health-connect', () => ({
  SdkAvailabilityStatus: {
    SDK_UNAVAILABLE: 1,
    SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED: 2,
    SDK_AVAILABLE: 3,
  },
  getSdkStatus: jest.fn(async () => 3),
  initialize: jest.fn(async () => true),
  getGrantedPermissions: jest.fn(async () => [
    { accessType: 'read', recordType: 'Weight' },
    { accessType: 'write', recordType: 'Steps' },
    { accessType: 'read', recordType: 'HeartRate' },
    { accessType: 'read', recordType: 'Steps' },
  ]),
  requestPermission: jest.fn(async (permissions: unknown[]) => permissions),
  aggregateRecord: jest.fn(async ({ recordType }: { recordType: string }) =>
    recordType === 'Steps'
      ? { dataOrigins: ['com.fitbit'], COUNT_TOTAL: 6400 }
      : { dataOrigins: [], SLEEP_DURATION_TOTAL: 0 },
  ),
  readRecords: jest.fn(async () => ({ records: [{ weight: { inKilograms: 71.2 } }] })),
  openHealthConnectSettings: jest.fn(),
}));

const mocked = jest.mocked(HealthConnect);
const MIDNIGHT = Date.UTC(2026, 11, 7);
const HOUR = 3_600_000;

describe('device health reader (Android)', () => {
  it('maps the SDK status', async () => {
    const reader = createDeviceHealthReader();
    expect(await reader.availability()).toBe('available');
    mocked.getSdkStatus.mockResolvedValueOnce(2);
    expect(await reader.availability()).toBe('needsUpdate');
    mocked.getSdkStatus.mockResolvedValueOnce(1);
    expect(await reader.availability()).toBe('unavailable');
  });

  it('reports only read access, in the canonical order', async () => {
    const reader = createDeviceHealthReader();
    expect(await reader.grantedMetrics()).toEqual(['steps', 'weight', 'heartRate']);
    expect(await reader.requestAccess(['steps', 'sleep'])).toEqual(['steps', 'sleep']);
    expect(mocked.requestPermission).toHaveBeenCalledWith([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'SleepSession' },
    ]);
    expect(mocked.initialize).toHaveBeenCalledTimes(1);
  });

  it('reads only the metrics shared, with no data as null', async () => {
    const reader = createDeviceHealthReader();
    const windows = healthWindows(MIDNIGHT, MIDNIGHT + 10 * HOUR);
    expect(await reader.readDay(windows, ['steps', 'sleep', 'weight'])).toEqual({
      steps: 6400,
      sleepSeconds: null,
      weightKg: 71.2,
    });
    expect(mocked.readRecords).toHaveBeenCalledWith('Weight', {
      timeRangeFilter: {
        operator: 'between',
        startTime: new Date(windows.weight.startMs).toISOString(),
        endTime: new Date(windows.weight.endMs).toISOString(),
      },
      ascendingOrder: false,
      pageSize: 1,
    });
    mocked.readRecords.mockClear();
    expect(await reader.readDay(windows, [])).toEqual({
      steps: null,
      sleepSeconds: null,
      weightKg: null,
    });
    expect(mocked.readRecords).not.toHaveBeenCalled();
  });

  it('fails clearly when Health Connect does not start', async () => {
    mocked.initialize.mockResolvedValueOnce(false);
    await expect(createDeviceHealthReader().grantedMetrics()).rejects.toThrow('did not start');
  });

  it('opens settings, or the Play Store when an update is needed', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const reader = createDeviceHealthReader();
    reader.openSettings();
    await new Promise(process.nextTick);
    expect(mocked.openHealthConnectSettings).toHaveBeenCalledTimes(1);
    mocked.getSdkStatus.mockResolvedValueOnce(2);
    reader.openSettings();
    await new Promise(process.nextTick);
    expect(openURL).toHaveBeenCalledWith(expect.stringContaining('healthdata'));
  });
});
