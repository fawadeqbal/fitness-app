import { HEALTH_METRICS, sharedByCategory, toConnectOutcome } from '../index';

describe('sharedByCategory', () => {
  it('counts every category in order, with its total', () => {
    expect(sharedByCategory(['steps', 'distance', 'sleep', 'heartRate'])).toEqual([
      { category: 'activity', shared: 2, total: 6 },
      { category: 'sleep', shared: 1, total: 1 },
      { category: 'heart', shared: 1, total: 5 },
      { category: 'body', shared: 0, total: 2 },
      { category: 'nutrition', shared: 0, total: 2 },
    ]);
  });

  it('adds up to every metric when all are shared', () => {
    const total = sharedByCategory(HEALTH_METRICS).reduce((sum, row) => sum + row.shared, 0);
    expect(total).toBe(HEALTH_METRICS.length);
  });
});

describe('toConnectOutcome', () => {
  it('says nothing was shared for an empty grant', () => {
    expect(toConnectOutcome([])).toEqual({ kind: 'nothingShared' });
  });

  it('summarises what was shared out of every type', () => {
    const outcome = toConnectOutcome(['weight', 'bodyFat', 'sleep']);
    expect(outcome).toMatchObject({ kind: 'connected', shared: 3, total: HEALTH_METRICS.length });
    expect(outcome.kind === 'connected' && outcome.categories[3]).toEqual({
      category: 'body',
      shared: 2,
      total: 2,
    });
  });

  it('counts each type once', () => {
    expect(toConnectOutcome(['steps', 'steps'])).toMatchObject({ shared: 1 });
  });
});
