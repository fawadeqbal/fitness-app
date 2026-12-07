import {
  bucketByDay,
  groupDays,
  hasAnyHistory,
  HEALTH_METRIC_SPEC,
  HEALTH_METRICS,
  historyDaysToRead,
  metricsInCategory,
  summarizeSeries,
  toHealthHistory,
  type HealthDayValue,
} from '../index';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const START = Date.UTC(2026, 10, 23);
const dayStarts = (count: number) => Array.from({ length: count }, (_, i) => START + i * DAY);
const at = (dayIndex: number, hour = 12) => START + dayIndex * DAY + hour * HOUR;
const day = (index: number, value: number | null, secondary: number | null = null) => ({
  dayStart: START + index * DAY,
  value,
  secondary,
});

describe('HEALTH_METRIC_SPEC', () => {
  it('describes every metric', () => {
    expect(Object.keys(HEALTH_METRIC_SPEC).sort()).toEqual([...HEALTH_METRICS].sort());
  });

  it('groups metrics by how people think about them, keeping order', () => {
    expect(metricsInCategory('activity', HEALTH_METRICS)).toEqual([
      'steps',
      'distance',
      'activeCalories',
      'totalCalories',
      'exercise',
      'floors',
    ]);
    expect(metricsInCategory('heart', ['weight', 'restingHeartRate', 'heartRate'])).toEqual([
      'restingHeartRate',
      'heartRate',
    ]);
  });
});

describe('bucketByDay', () => {
  const starts = dayStarts(3);
  const end = START + 3 * DAY;

  it('sums, averages or keeps the latest reading of each day', () => {
    const samples = [
      { at: at(0, 9), value: 1000 },
      { at: at(0, 18), value: 500 },
      { at: at(2, 8), value: 70 },
    ];
    expect(bucketByDay(samples, starts, end, 'sum').map((d) => d.value)).toEqual([1500, null, 70]);
    expect(bucketByDay(samples, starts, end, 'average')[0]?.value).toBe(750);
    expect(bucketByDay(samples, starts, end, 'latest')[0]?.value).toBe(500);
  });

  it('keeps the second value of the latest reading (blood pressure)', () => {
    const samples = [
      { at: at(1, 20), value: 121, secondary: 79 },
      { at: at(1, 7), value: 130, secondary: 85 },
    ];
    expect(bucketByDay(samples, starts, end, 'latest')[1]).toEqual({
      dayStart: START + DAY,
      value: 121,
      secondary: 79,
    });
  });

  it('drops readings outside the days, zeros and nonsense', () => {
    const samples = [
      { at: START - 1, value: 5 },
      { at: end, value: 5 },
      { at: at(1), value: 0 },
      { at: at(1), value: Number.NaN },
      { at: at(1), value: -3 },
    ];
    expect(bucketByDay(samples, starts, end, 'sum').map((d) => d.value)).toEqual([
      null,
      null,
      null,
    ]);
  });

  it('returns nothing for no days', () => {
    expect(bucketByDay([{ at: at(0), value: 1 }], [], end, 'sum')).toEqual([]);
  });
});

describe('summarizeSeries', () => {
  it('gives average, total, best, lowest, latest and change on the period before', () => {
    const summary = summarizeSeries(
      [day(3, 4000), day(4, null), day(5, 8000)],
      [day(0, 3000), day(1, null), day(2, 3000)],
    );
    expect(summary).toEqual({
      average: 6000,
      total: 12000,
      best: day(5, 8000),
      lowest: day(3, 4000),
      latest: day(5, 8000),
      daysWithData: 2,
      previousAverage: 3000,
      change: 3000,
    });
  });

  it('has no numbers and no change without data', () => {
    const summary = summarizeSeries([day(0, null)], [day(1, 5)]);
    expect(summary.average).toBeNull();
    expect(summary.total).toBeNull();
    expect(summary.best).toBeNull();
    expect(summary.change).toBeNull();
    expect(summary.daysWithData).toBe(0);
  });
});

describe('toHealthHistory', () => {
  it('splits the days read into this range and the one before', () => {
    const count = historyDaysToRead('week');
    expect(count).toBe(14);
    const history = toHealthHistory(
      {
        steps: [
          { at: at(0), value: 2000 },
          { at: at(13), value: 9000 },
        ],
        weight: [],
      },
      dayStarts(count),
      START + count * DAY,
      'week',
    );
    expect(history.steps?.days).toHaveLength(7);
    expect(history.steps?.days[6]?.value).toBe(9000);
    expect(history.steps?.summary.previousAverage).toBe(2000);
    expect(history.steps?.summary.change).toBe(7000);
    expect(history.weight?.summary.daysWithData).toBe(0);
    expect(history.sleep).toBeUndefined();
    expect(hasAnyHistory(history)).toBe(true);
    expect(hasAnyHistory(history.weight ? { weight: history.weight } : {})).toBe(false);
  });
});

describe('groupDays', () => {
  it('averages the days with data in each bucket, newest bucket ending on the last day', () => {
    const days: HealthDayValue[] = [
      day(0, 10),
      day(1, 20, 60),
      day(2, null),
      day(3, 40, 80),
      day(4, null),
    ];
    expect(groupDays(days, 2)).toEqual([
      { dayStart: START, value: 10, secondary: null },
      { dayStart: START + DAY, value: 20, secondary: 60 },
      { dayStart: START + 3 * DAY, value: 40, secondary: 80 },
    ]);
  });

  it('leaves days alone for buckets of one', () => {
    const days = [day(0, 1)];
    expect(groupDays(days, 1)).toEqual(days);
  });
});
