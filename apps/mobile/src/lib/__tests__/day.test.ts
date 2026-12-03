import {
  daysAgo,
  isSameLocalDay,
  lastDayStarts,
  localHour,
  startOfLocalDay,
  startOfLocalWeek,
  weekDayStarts,
} from '../day';

const at = new Date(2026, 11, 3, 15, 30).getTime(); // Thursday 3 Dec 2026, 15:30 local

describe('local days', () => {
  it('finds local midnight, the week start and the hour', () => {
    expect(startOfLocalDay(at)).toBe(new Date(2026, 11, 3).getTime());
    expect(startOfLocalWeek(at)).toBe(new Date(2026, 10, 30).getTime());
    expect(localHour(at)).toBe(15);
    expect(isSameLocalDay(at, new Date(2026, 11, 3, 1).getTime())).toBe(true);
  });

  it('lists calendar days', () => {
    expect(lastDayStarts(3, at)).toEqual([1, 2, 3].map((d) => new Date(2026, 11, d).getTime()));
    expect(weekDayStarts(at)[6]).toBe(new Date(2026, 11, 6).getTime());
    expect(daysAgo(2, at)).toBe(new Date(2026, 11, 1).getTime());
  });
});
