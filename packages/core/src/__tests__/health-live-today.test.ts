import { liveTotals, toHealthHistory, toHealthToday, withLiveToday } from '../index';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const START = Date.UTC(2026, 11, 1);
const TODAY = START + 6 * DAY;
const dayStarts = Array.from({ length: 14 }, (_, i) => START - 7 * DAY + i * DAY);

describe('withLiveToday', () => {
  it('swaps a stale reading for today with the live one, keeping earlier days', () => {
    // Progress read 11,265 a few minutes ago; Today's live read says 11,387 now.
    const history = {
      steps: [
        { at: TODAY - DAY + 12 * HOUR, value: 9000 },
        { at: TODAY + 12 * HOUR, value: 11_265 },
      ],
      weight: [{ at: TODAY + 8 * HOUR, value: 81 }],
    };
    const live = { steps: [{ at: TODAY + 12 * HOUR, value: 11_387 }] };
    const merged = withLiveToday(history, live, TODAY);
    expect(merged.steps).toEqual([
      { at: TODAY - DAY + 12 * HOUR, value: 9000 },
      { at: TODAY + 12 * HOUR, value: 11_387 },
    ]);
    expect(merged.weight).toBe(history.weight);
    const series = toHealthHistory(merged, dayStarts, TODAY + DAY, 'week').steps;
    expect(series?.days.at(-1)?.value).toBe(11_387);
  });

  it('adds today when the history had nothing for it yet', () => {
    const merged = withLiveToday({}, { distance: [{ at: TODAY + HOUR, value: 7.5 }] }, TODAY);
    expect(merged.distance).toEqual([{ at: TODAY + HOUR, value: 7.5 }]);
  });
});

describe('liveTotals and toHealthToday', () => {
  it('sums each live metric and drops empty ones', () => {
    const totals = liveTotals({
      steps: [{ at: TODAY, value: 11_387 }],
      exercise: [{ at: TODAY, value: 0 }],
      distance: [
        { at: TODAY, value: 3 },
        { at: TODAY + HOUR, value: 4.5 },
      ],
    });
    expect(totals).toEqual({ steps: 11_387, distance: 7.5 });
  });

  it('takes steps from the live totals so Today and Progress agree', () => {
    const today = toHealthToday(
      { steps: 11_386.6, activeCalories: 699 },
      { steps: null, sleepSeconds: null, weightKg: 81.04 },
    );
    expect(today).toEqual({
      steps: 11_387,
      sleepMin: null,
      weightKg: 81,
      totals: { steps: 11_386.6, activeCalories: 699 },
    });
  });
});
