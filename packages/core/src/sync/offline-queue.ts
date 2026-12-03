/**
 * Pure logic for the offline write queue. Storage (MMKV) and transport (Supabase) live in the
 * app's data layer; this file only decides what to send, when, and what to keep.
 *
 * - Ops are keyed by the client UUID of the row they write, so re-sending is idempotent.
 * - Enqueuing an op for a row that is already queued replaces it in place: last write wins per row.
 */
export interface QueuedOp<TPayload> {
  /** Client UUID of the row this op writes. */
  readonly id: string;
  readonly kind: 'upsert' | 'delete';
  readonly payload: TPayload;
  readonly attempts: number;
  /** Epoch ms before which the op is not retried. */
  readonly nextAttemptAt: number;
}

export type OfflineQueue<TPayload> = readonly QueuedOp<TPayload>[];

export const RETRY_BASE_MS = 2_000;
export const RETRY_MAX_MS = 5 * 60_000;

/** Exponential backoff: 2 s, 4 s, 8 s ... capped at 5 minutes. */
export const retryDelayMs = (attempts: number): number =>
  Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** Math.max(0, attempts - 1));

/** Replacing keeps the op's place in line, so a parent row (session) still syncs before its children (sets). */
export const enqueue = <T>(
  queue: OfflineQueue<T>,
  op: Pick<QueuedOp<T>, 'id' | 'kind' | 'payload'>,
  now: number,
): OfflineQueue<T> => {
  const fresh: QueuedOp<T> = { ...op, attempts: 0, nextAttemptAt: now };
  return queue.some((queued) => queued.id === op.id)
    ? queue.map((queued) => (queued.id === op.id ? fresh : queued))
    : [...queue, fresh];
};

export const dueOps = <T>(queue: OfflineQueue<T>, now: number): OfflineQueue<T> =>
  queue.filter((op) => op.nextAttemptAt <= now);

export const markSent = <T>(queue: OfflineQueue<T>, id: string): OfflineQueue<T> =>
  queue.filter((op) => op.id !== id);

/** A retryable failure stays queued with backoff; a permanent one is dropped (and reported). */
export const markFailed = <T>(
  queue: OfflineQueue<T>,
  id: string,
  now: number,
  isRetryableFailure: boolean,
): OfflineQueue<T> =>
  isRetryableFailure
    ? queue.map((op) => {
        if (op.id !== id) return op;
        const attempts = op.attempts + 1;
        return { ...op, attempts, nextAttemptAt: now + retryDelayMs(attempts) };
      })
    : markSent(queue, id);
