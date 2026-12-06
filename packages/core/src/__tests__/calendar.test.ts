import { activeDayCount, dayIntensity, calendarWeeks } from '../progress/calendar';

const DAY = 86_400_000;
const days = (totals: number[]) => totals.map((total, index) => ({ dayStart: index * DAY, total }));

describe('dayIntensity', () => {
  it('buckets minutes against the daily goal', () => {
    expect(dayIntensity(0, 30)).toBe(0);
    expect(dayIntensity(10, 30)).toBe(1);
    expect(dayIntensity(15, 30)).toBe(2);
    expect(dayIntensity(44, 30)).toBe(2);
    expect(dayIntensity(45, 30)).toBe(3);
  });

  it('treats any minutes as a solid day when there is no goal', () => {
    expect(dayIntensity(5, 0)).toBe(2);
    expect(dayIntensity(0, 0)).toBe(0);
  });
});

describe('calendarWeeks', () => {
  it('groups days into weeks of seven, oldest first', () => {
    const weeks = calendarWeeks(days([0, 10, 30, 0, 50, 0, 0, 20, 0, 0, 0, 0, 0, 0]), 30, 99 * DAY);
    expect(weeks).toEqual([
      [0, 1, 2, 0, 3, 0, 0],
      [2, 0, 0, 0, 0, 0, 0],
    ]);
  });

  it('marks days after now as still to come', () => {
    const weeks = calendarWeeks(days([30, 0, 0, 0, 0, 0, 0]), 30, 2 * DAY);
    expect(weeks).toEqual([[2, 0, 0, null, null, null, null]]);
  });

  it('returns no weeks for no days', () => {
    expect(calendarWeeks([], 30, 0)).toEqual([]);
  });
});

describe('activeDayCount', () => {
  it('counts days with any minutes', () => {
    expect(activeDayCount(days([0, 5, 0, 30]))).toBe(2);
  });
});
