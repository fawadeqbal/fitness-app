import {
  hasAnyHealthData,
  healthWindows,
  sortMetrics,
  splitMinutes,
  toHealthDay,
  WEIGHT_LOOKBACK_DAYS,
} from '../health/daily-health';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MIDNIGHT = Date.UTC(2026, 11, 7);

describe('healthWindows', () => {
  it('reads steps from midnight, sleep across last night and weight from the last weeks', () => {
    const now = MIDNIGHT + 9 * HOUR;
    const windows = healthWindows(MIDNIGHT, now);
    expect(windows.steps).toEqual({ startMs: MIDNIGHT, endMs: now });
    expect(windows.sleep).toEqual({ startMs: MIDNIGHT - 6 * HOUR, endMs: MIDNIGHT + 12 * HOUR });
    expect(windows.weight).toEqual({ startMs: now - WEIGHT_LOOKBACK_DAYS * DAY, endMs: now });
  });

  it('never ends the steps window before it starts', () => {
    expect(healthWindows(MIDNIGHT, MIDNIGHT - 1).steps).toEqual({
      startMs: MIDNIGHT,
      endMs: MIDNIGHT,
    });
  });
});

describe('toHealthDay', () => {
  it('rounds steps, turns sleep into minutes and weight to one decimal', () => {
    expect(toHealthDay({ steps: 8123.6, sleepSeconds: 27_150, weightKg: 72.468 })).toEqual({
      steps: 8124,
      sleepMin: 453,
      weightKg: 72.5,
    });
  });

  it('treats missing, zero and nonsense values as no data', () => {
    const day = toHealthDay({ steps: 0, sleepSeconds: Number.NaN, weightKg: null });
    expect(day).toEqual({ steps: null, sleepMin: null, weightKg: null });
    expect(hasAnyHealthData(day)).toBe(false);
    expect(hasAnyHealthData({ ...day, weightKg: 70 })).toBe(true);
  });
});

describe('splitMinutes', () => {
  it('splits into hours and minutes', () => {
    expect(splitMinutes(452)).toEqual({ hours: 7, minutes: 32 });
    expect(splitMinutes(45)).toEqual({ hours: 0, minutes: 45 });
    expect(splitMinutes(-5)).toEqual({ hours: 0, minutes: 0 });
  });
});

describe('sortMetrics', () => {
  it('keeps the canonical order and drops unknown or repeated metrics', () => {
    expect(sortMetrics(['weight', 'heartRate', 'steps', 'weight', 'pulse'])).toEqual([
      'steps',
      'weight',
      'heartRate',
    ]);
  });
});
