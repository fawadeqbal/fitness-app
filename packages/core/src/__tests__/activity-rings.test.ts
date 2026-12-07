import { ACTIVITY_GOALS, activityDays, activityProgress } from '../index';

const DAY = 86_400_000;
const MON = Date.UTC(2026, 11, 7);
const day = (offset: number, value: number | null) => ({
  dayStart: MON + offset * DAY,
  value,
  secondary: null,
});

describe('activityDays', () => {
  it('takes Move and Steps from Health Connect and the larger Exercise figure', () => {
    const days = activityDays(
      [MON, MON + DAY, MON + 2 * DAY],
      {
        activeCalories: [day(0, 699), day(1, 320)],
        exercise: [day(0, 18), day(1, 40)],
        steps: [day(0, 11_387)],
      },
      [
        { dayStart: MON, total: 25 },
        { dayStart: MON + DAY, total: 30 },
      ],
    );
    expect(days).toEqual([
      { dayStart: MON, moveKcal: 699, exerciseMin: 25, steps: 11_387 },
      { dayStart: MON + DAY, moveKcal: 320, exerciseMin: 40, steps: null },
      { dayStart: MON + 2 * DAY, moveKcal: null, exerciseMin: 0, steps: null },
    ]);
  });
});

describe('activityProgress', () => {
  it('fills each ring against its goal; no data is an empty ring', () => {
    expect(
      activityProgress({ dayStart: MON, moveKcal: 699, exerciseMin: 15, steps: null }),
    ).toEqual({ move: 699 / ACTIVITY_GOALS.moveKcal, exercise: 0.5, steps: 0 });
  });
});
