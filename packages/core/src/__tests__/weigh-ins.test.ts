import { latestWeighIn, mergeWeighIns, type WeightEntry } from '../progress/weight';

const DAY = 86_400_000;
const dayOf = (at: number) => Math.floor(at / DAY) * DAY;
const entry = (id: string, day: number, hour: number, weightKg: number): WeightEntry => ({
  id,
  measuredAt: day * DAY + hour * 3_600_000,
  weightKg,
});

describe('mergeWeighIns', () => {
  it('keeps the logged weigh-in on a day both sources have, and imported ones on other days', () => {
    const logged = [entry('log-2', 2, 8, 80.2), entry('log-5', 5, 7, 79.8)];
    const imported = [
      entry('hc-1', 1, 12, 80.6),
      entry('hc-2', 2, 12, 80.1),
      entry('hc-6', 6, 12, 79.5),
    ];
    expect(mergeWeighIns(logged, imported, dayOf).map((e) => e.id)).toEqual([
      'hc-1',
      'log-2',
      'log-5',
      'hc-6',
    ]);
  });

  it('works with only one source', () => {
    expect(mergeWeighIns([], [entry('hc', 1, 12, 70)], dayOf)).toHaveLength(1);
    expect(mergeWeighIns([entry('log', 1, 12, 70)], [], dayOf)).toHaveLength(1);
  });
});

describe('latestWeighIn', () => {
  it('is the newest entry, or null', () => {
    expect(latestWeighIn([])).toBeNull();
    expect(latestWeighIn([entry('a', 3, 8, 80), entry('b', 1, 8, 81)])?.id).toBe('a');
  });
});
