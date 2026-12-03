import { appError, type LoggedSet } from '@fitness/core';

import { createMemoryStore } from '@/lib/key-value-store';
import { testUuid } from '@/test-utils/test-ids';

import type { RemoteWorkoutGateway } from '../api/remote-gateway';
import { createWorkoutLogRepository } from '../api/workout-log-repository';

jest.mock('@/lib/report-error', () => ({ reportError: jest.fn() }));

const SESSION = testUuid(1);
const T0 = Date.parse('2026-12-03T06:00:00.000Z');

const set = (n: number, overrides: Partial<LoggedSet> = {}): LoggedSet => ({
  id: testUuid(100 + n),
  sessionId: SESSION,
  exerciseId: 'goblet-squat',
  setNumber: n,
  kind: 'reps',
  value: 10,
  weightKg: 12,
  completedAt: T0 + n * 60_000,
  ...overrides,
});

function setup(gateway: Partial<RemoteWorkoutGateway> = {}) {
  const calls: string[] = [];
  const fullGateway: RemoteWorkoutGateway = {
    upsertSession: jest.fn(async (row) => void calls.push(`session:${row.id}`)),
    upsertSet: jest.fn(async (row) => void calls.push(`set:${row.id}`)),
    deleteSet: jest.fn(async (id) => void calls.push(`delete:${id}`)),
    ...gateway,
  };
  const store = createMemoryStore();
  const repo = createWorkoutLogRepository({ store, gateway: fullGateway, clock: () => T0 });
  return { repo, store, calls, gateway: fullGateway };
}

describe('offline workout log', () => {
  it('saves locally first and reads back without any network', async () => {
    const { repo } = setup();
    await repo.saveSession({ id: SESSION, planId: 'plan', startedAt: T0, finishedAt: null });
    await repo.saveSet(set(1));
    await repo.saveSet(set(2));
    await repo.saveSet(set(2, { value: 12 }));
    await repo.removeSet(set(1));
    const stored = await repo.getSession(SESSION);
    expect(stored?.sets).toEqual([set(2, { value: 12 })]);
    expect(repo.pendingCount()).toBe(3);
    expect(await repo.listSessionsSince(T0)).toHaveLength(1);
    expect(await repo.listSessionsSince(T0 + 1)).toHaveLength(0);
    expect(await repo.getSession(testUuid(9))).toBeNull();
  });

  it('syncs in order, session before sets, and empties the queue', async () => {
    const { repo, calls } = setup();
    await repo.saveSession({ id: SESSION, planId: 'plan', startedAt: T0, finishedAt: null });
    await repo.saveSet(set(1));
    await repo.saveSession({ id: SESSION, planId: 'plan', startedAt: T0, finishedAt: T0 + 1 });
    await repo.removeSet(set(1));
    await repo.sync(T0);
    expect(calls).toEqual([`session:${SESSION}`, `delete:${set(1).id}`]);
    expect(repo.pendingCount()).toBe(0);
  });

  it('keeps everything queued, in order, when offline, then retries after backoff', async () => {
    let isOnline = false;
    const { repo, calls } = setup({
      upsertSession: jest.fn(async (row) => {
        if (!isOnline) throw appError('network');
        calls.push(`session:${row.id}`);
      }),
    });
    await repo.saveSession({ id: SESSION, planId: 'plan', startedAt: T0, finishedAt: null });
    await repo.saveSet(set(1));
    await repo.sync(T0);
    expect(calls).toEqual([]);
    expect(repo.pendingCount()).toBe(2);

    isOnline = true;
    await repo.sync(T0 + 1);
    expect(calls).toEqual([]); // still backing off; the set must not jump ahead of its session
    await repo.sync(T0 + 60_000);
    expect(calls).toEqual([`session:${SESSION}`, `set:${set(1).id}`]);
  });

  it('drops a permanently rejected op and carries on', async () => {
    const { repo, calls } = setup({
      upsertSession: jest.fn(async () => {
        throw appError('validation');
      }),
    });
    await repo.saveSession({ id: SESSION, planId: 'plan', startedAt: T0, finishedAt: null });
    await repo.saveSet(set(1));
    await repo.sync(T0);
    expect(calls).toEqual([`set:${set(1).id}`]);
    expect(repo.pendingCount()).toBe(0);
  });

  it('treats unknown errors as retryable', async () => {
    const { repo } = setup({
      upsertSet: jest.fn(async () => {
        throw new Error('boom');
      }),
    });
    await repo.saveSet(set(1));
    await repo.sync(T0);
    expect(repo.pendingCount()).toBe(1);
  });

  it('rejects corrupted device data instead of trusting it', async () => {
    const { repo, store } = setup();
    store.set(`workout-log/sets/${SESSION}`, JSON.stringify([{ id: 'not-a-uuid' }]));
    store.set(
      'workout-log/sessions',
      JSON.stringify([
        { id: SESSION, plan_id: 'p', started_at: new Date(T0).toISOString(), finished_at: null },
      ]),
    );
    await expect(repo.getSession(SESSION)).rejects.toThrow();
  });
});
