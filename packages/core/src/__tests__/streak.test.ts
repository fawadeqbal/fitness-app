import { sessionsNeededPerWeek, weeklyStreak } from '../workout/streak';

const day = (iso: string) => Date.parse(`${iso}T10:00:00Z`);

describe('weekly streak with mercy', () => {
  it('needs 75% of planned days, rounded up, at least 1', () => {
    expect(sessionsNeededPerWeek(4)).toBe(3);
    expect(sessionsNeededPerWeek(3)).toBe(3);
    expect(sessionsNeededPerWeek(0)).toBe(1);
  });

  // 2026-11-23 and 2026-11-30 are Mondays; 2026-12-03 is a Thursday.
  const lastTwoWeeks = [
    '2026-11-16',
    '2026-11-18',
    '2026-11-20',
    '2026-11-23',
    '2026-11-25',
    '2026-11-29',
  ].map(day);

  it('counts past qualifying weeks while this week is still open', () => {
    expect(weeklyStreak(lastTwoWeeks, 4, day('2026-12-03'))).toBe(2);
  });

  it('adds this week once it qualifies, and counts a day once', () => {
    const thisWeek = ['2026-11-30', '2026-12-01', '2026-12-01', '2026-12-03'].map(day);
    expect(weeklyStreak([...lastTwoWeeks, ...thisWeek], 4, day('2026-12-03'))).toBe(3);
  });

  it('breaks after a week that missed the bar', () => {
    expect(weeklyStreak(lastTwoWeeks, 4, day('2026-12-10'))).toBe(0);
    expect(weeklyStreak([], 3, day('2026-12-03'))).toBe(0);
  });
});
