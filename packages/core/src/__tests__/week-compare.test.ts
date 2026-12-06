import { freshestArea } from '../library/body-areas';
import { compareWeeks } from '../progress/week-compare';
import type { LoggedSet } from '../workout/types';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const WEEK_START = Date.parse('2026-11-30T00:00:00Z');
const NOW = WEEK_START + 6 * DAY;

const set = (at: number, weightKg: number | null, value = 10): LoggedSet => ({
  id: `s-${at}-${value}`,
  sessionId: 'x',
  exerciseId: 'squat',
  setNumber: 1,
  value,
  kind: 'reps',
  weightKg,
  completedAt: at,
});

describe('compareWeeks', () => {
  it('splits finished sessions and sets into this week and last week', () => {
    const sessions = [
      { startedAt: WEEK_START + DAY, finishedAt: WEEK_START + DAY + HOUR / 2 },
      { startedAt: WEEK_START + 2 * DAY, finishedAt: null },
      { startedAt: WEEK_START - 3 * DAY, finishedAt: WEEK_START - 3 * DAY + HOUR },
      { startedAt: WEEK_START - 9 * DAY, finishedAt: WEEK_START - 9 * DAY + HOUR },
    ];
    const sets = [
      set(WEEK_START + DAY, 40),
      set(WEEK_START + DAY, null),
      set(WEEK_START - 3 * DAY, 20, 8),
    ];
    const result = compareWeeks(sessions, sets, WEEK_START, NOW);
    expect(result.thisWeek).toEqual({ workouts: 1, minutes: 30, sets: 2, volumeKg: 400 });
    expect(result.lastWeek).toEqual({ workouts: 1, minutes: 60, sets: 1, volumeKg: 160 });
  });
});

describe('freshestArea', () => {
  it('picks the area worked least, in map order on a tie', () => {
    expect(freshestArea({})).toBe('chest');
    expect(freshestArea({ chest: 3, lats: 2, shoulders: 1, biceps: 1, quads: 4, abs: 2 })).toBe(
      'shoulders',
    );
  });
});
