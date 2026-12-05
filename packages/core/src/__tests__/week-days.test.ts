import { weekProgress } from '../progress/week-days';

const week = (totals: number[]) => totals.map((total, index) => ({ dayStart: index, total }));

describe('weekProgress', () => {
  it('marks trained days done, rings today, and splits the rest into planned and rest days', () => {
    const result = weekProgress(week([30, 0, 0, 0, 0, 0, 0]), [0, 2, 4], 2);
    expect(result.days).toEqual(['done', 'rest', 'today', 'rest', 'open', 'rest', 'rest']);
    expect(result).toMatchObject({ done: 1, planned: 3 });
  });

  it('counts a workout on an unplanned day, and today once trained', () => {
    const result = weekProgress(week([0, 20, 0, 0, 0, 0, 0]), [0], 1);
    expect(result.days.slice(0, 2)).toEqual(['open', 'done']);
    expect(result.done).toBe(1);
  });
});
