import { weeklySummary } from '../progress/weekly-summary';

const MIN = 60_000;
const DAY = 86_400_000;
// A Monday, 00:00 UTC; the app passes the local Monday.
const MONDAY = Date.parse('2026-11-30T00:00:00Z');
const session = (at: number, minutes: number) => ({
  startedAt: at,
  finishedAt: at + minutes * MIN,
});
const set = (at: number) => ({
  id: String(at),
  sessionId: 's',
  exerciseId: 'squat',
  setNumber: 1,
  value: 10,
  kind: 'reps' as const,
  weightKg: 50,
  completedAt: at,
});

const lastWeek = [
  session(MONDAY - 6 * DAY, 30),
  session(MONDAY - 4 * DAY, 30),
  session(MONDAY - 2 * DAY, 40),
];
const weekBefore = [session(MONDAY - 13 * DAY, 20)];
const base = { sets: [set(MONDAY - 6 * DAY)], weekStart: MONDAY, plannedPerWeek: 3 };

describe('weekly summary', () => {
  it('shows nothing from Tuesday to Saturday', () => {
    expect(weeklySummary({ ...base, sessions: lastWeek, now: MONDAY + DAY, today: 1 })).toBeNull();
    expect(
      weeklySummary({ ...base, sessions: lastWeek, now: MONDAY + 5 * DAY, today: 5 }),
    ).toBeNull();
  });

  it('on Monday sums up last week against the week before', () => {
    const summary = weeklySummary({
      ...base,
      sessions: [...lastWeek, ...weekBefore],
      now: MONDAY + 8 * 3_600_000,
      today: 0,
    });
    expect(summary).toMatchObject({
      isThisWeek: false,
      week: { workouts: 3, minutes: 100, sets: 1, volumeKg: 500 },
      previous: { workouts: 1, minutes: 20 },
      mood: 'planMet',
      minutesMore: 80,
    });
  });

  it('on Sunday sums up the week so far, kindly when it was light', () => {
    const sunday = MONDAY + 6 * DAY + 10 * 3_600_000;
    const summary = weeklySummary({
      ...base,
      sessions: [...lastWeek, session(MONDAY + DAY, 15)],
      now: sunday,
      today: 6,
    });
    expect(summary).toMatchObject({ isThisWeek: true, mood: 'onTheBoard', minutesMore: 0 });
    expect(summary?.week.workouts).toBe(1);
  });

  it('calls an empty week a fresh start', () => {
    expect(weeklySummary({ ...base, sessions: [], now: MONDAY, today: 0 })?.mood).toBe(
      'freshStart',
    );
  });
});
