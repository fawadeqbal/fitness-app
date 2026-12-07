import * as HealthConnect from 'react-native-health-connect';

import { readHealthHistory } from '../health-connect-history';

const MIDNIGHT = Date.UTC(2026, 11, 6);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const iso = (ms: number) => new Date(ms).toISOString();

const bucket = (startMs: number, result: Record<string, unknown>, origins = ['com.fitbit']) => ({
  startTime: iso(startMs),
  endTime: iso(startMs + DAY),
  result: { dataOrigins: origins, ...result },
});

jest.mock('react-native-health-connect', () => ({
  aggregateGroupByDuration: jest.fn(),
  readRecords: jest.fn(),
}));

const mocked = jest.mocked(HealthConnect);
const window = { startMs: MIDNIGHT, endMs: MIDNIGHT + DAY + 9 * HOUR };

describe('readHealthHistory', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads daily aggregates in metric units, one reading at the middle of each day', async () => {
    mocked.aggregateGroupByDuration.mockImplementation(async ({ recordType }) => {
      if (recordType === 'Steps') {
        return [bucket(MIDNIGHT, { COUNT_TOTAL: 9000 }), bucket(MIDNIGHT + DAY, {}, [])];
      }
      if (recordType === 'Distance') {
        return [bucket(MIDNIGHT, { DISTANCE: { inKilometers: 6.4 } })];
      }
      return [
        bucket(MIDNIGHT, {
          SYSTOLIC_AVG: { inMillimetersOfMercury: 120 },
          DIASTOLIC_AVG: { inMillimetersOfMercury: 80 },
        }),
      ];
    });
    const history = await readHealthHistory(
      window,
      ['steps', 'distance', 'bloodPressure'],
      jest.fn(),
    );
    expect(history).toEqual({
      steps: [{ at: MIDNIGHT + 12 * HOUR, value: 9000 }],
      distance: [{ at: MIDNIGHT + 12 * HOUR, value: 6.4 }],
      bloodPressure: [{ at: MIDNIGHT + 12 * HOUR, value: 120, secondary: 80 }],
    });
    expect(mocked.aggregateGroupByDuration).toHaveBeenCalledWith({
      recordType: 'Steps',
      timeRangeFilter: {
        operator: 'between',
        startTime: iso(MIDNIGHT),
        endTime: iso(window.endMs),
      },
      timeRangeSlicer: { duration: 'DAYS', length: 1 },
    });
  });

  it('counts each night towards the morning after (6 pm to 6 pm)', async () => {
    mocked.aggregateGroupByDuration.mockResolvedValue([
      bucket(MIDNIGHT - 6 * HOUR, { SLEEP_DURATION_TOTAL: 7 * 3600 }),
    ] as never);
    const history = await readHealthHistory(window, ['sleep'], jest.fn());
    expect(history.sleep).toEqual([{ at: MIDNIGHT + 12 * HOUR, value: 420 }]);
    expect(mocked.aggregateGroupByDuration).toHaveBeenCalledWith(
      expect.objectContaining({
        timeRangeFilter: expect.objectContaining({ startTime: iso(MIDNIGHT - 6 * HOUR) }),
      }),
    );
  });

  it('pages through readings that have no aggregate', async () => {
    mocked.readRecords
      .mockResolvedValueOnce({
        records: [{ time: iso(MIDNIGHT + HOUR), percentage: 97 }],
        pageToken: 'next',
      } as never)
      .mockResolvedValueOnce({
        records: [{ time: iso(MIDNIGHT + 2 * HOUR), percentage: 95 }],
      } as never);
    const history = await readHealthHistory(window, ['oxygenSaturation'], jest.fn());
    expect(history.oxygenSaturation).toEqual([
      { at: MIDNIGHT + HOUR, value: 97 },
      { at: MIDNIGHT + 2 * HOUR, value: 95 },
    ]);
    expect(mocked.readRecords).toHaveBeenLastCalledWith(
      'OxygenSaturation',
      expect.objectContaining({ pageToken: 'next' }),
    );
  });

  it('leaves out a metric that fails and reports it, unless every metric failed', async () => {
    const onError = jest.fn();
    mocked.aggregateGroupByDuration.mockImplementation(async ({ recordType }) => {
      if (recordType === 'HeartRate') throw new Error('no access');
      return [bucket(MIDNIGHT, { BPM_AVG: 58 })] as never;
    });
    const history = await readHealthHistory(window, ['heartRate', 'restingHeartRate'], onError);
    expect(history).toEqual({ restingHeartRate: [{ at: MIDNIGHT + 12 * HOUR, value: 58 }] });
    expect(onError).toHaveBeenCalledTimes(1);
    await expect(readHealthHistory(window, ['heartRate'], onError)).rejects.toThrow('no access');
  });

  it('reads nothing for no metrics', async () => {
    expect(await readHealthHistory(window, [], jest.fn())).toEqual({});
    expect(mocked.aggregateGroupByDuration).not.toHaveBeenCalled();
  });
});
