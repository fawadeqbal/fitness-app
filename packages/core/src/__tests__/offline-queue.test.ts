import {
  dueOps,
  enqueue,
  markFailed,
  markSent,
  RETRY_MAX_MS,
  retryDelayMs,
  type OfflineQueue,
} from '../sync/offline-queue';

type Payload = { reps: number };
const empty: OfflineQueue<Payload> = [];

describe('offline queue', () => {
  it('replaces an op for the same row (last write wins)', () => {
    const queue = enqueue(
      enqueue(empty, { id: 'a', kind: 'upsert', payload: { reps: 8 } }, 0),
      { id: 'a', kind: 'upsert', payload: { reps: 10 } },
      5,
    );
    expect(queue).toEqual([
      { id: 'a', kind: 'upsert', payload: { reps: 10 }, attempts: 0, nextAttemptAt: 5 },
    ]);
  });

  it('keeps the replaced op in its original place', () => {
    const queue = [
      { id: 'session', kind: 'upsert' as const, payload: { reps: 0 } },
      { id: 'set', kind: 'upsert' as const, payload: { reps: 8 } },
      { id: 'session', kind: 'upsert' as const, payload: { reps: 1 } },
    ].reduce<OfflineQueue<Payload>>((q, op) => enqueue(q, op, 0), empty);
    expect(queue.map((op) => [op.id, op.payload.reps])).toEqual([
      ['session', 1],
      ['set', 8],
    ]);
  });

  it('backs off on retryable failures and drops permanent ones', () => {
    const queue = enqueue(
      enqueue(empty, { id: 'a', kind: 'upsert', payload: { reps: 8 } }, 0),
      { id: 'b', kind: 'delete', payload: { reps: 0 } },
      0,
    );
    const retried = markFailed(queue, 'a', 100, true);
    expect(retried[0]).toMatchObject({ attempts: 1, nextAttemptAt: 2_100 });
    expect(dueOps(retried, 1_000).map((op) => op.id)).toEqual(['b']);
    expect(markFailed(retried, 'b', 100, false).map((op) => op.id)).toEqual(['a']);
    expect(markSent(retried, 'a').map((op) => op.id)).toEqual(['b']);
  });

  it('caps the backoff', () => {
    expect(retryDelayMs(0)).toBe(2_000);
    expect(retryDelayMs(3)).toBe(8_000);
    expect(retryDelayMs(30)).toBe(RETRY_MAX_MS);
  });
});
