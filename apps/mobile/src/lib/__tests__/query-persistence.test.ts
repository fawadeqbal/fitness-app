import { QueryClient } from '@tanstack/react-query';

import { createMemoryStore } from '../key-value-store';
import {
  persistQueryCache,
  QUERY_CACHE_MAX_AGE_MS,
  QUERY_CACHE_SAVE_DELAY_MS,
  restoreQueryCache,
} from '../query-persistence';

const START = 1_700_000_000_000;

describe('saved query cache', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const saveFrom = (
    store: ReturnType<typeof createMemoryStore>,
    fill: (client: QueryClient) => void,
    options: { excludedKeyRoots?: readonly string[]; buster?: string } = {},
  ) => {
    const client = new QueryClient();
    const stop = persistQueryCache(client, {
      store,
      clock: () => START,
      buster: options.buster ?? 'v1',
      excludedKeyRoots: options.excludedKeyRoots ?? [],
    });
    fill(client);
    jest.advanceTimersByTime(QUERY_CACHE_SAVE_DELAY_MS);
    stop();
  };

  it('opens the next launch with the last data, before anything is fetched', () => {
    const store = createMemoryStore();
    saveFrom(store, (client) => client.setQueryData(['pro', 'plan'], { tier: 'pro' }));

    const next = new QueryClient();
    restoreQueryCache(next, { store, clock: () => START + 1, buster: 'v1' });
    expect(next.getQueryData(['pro', 'plan'])).toEqual({ tier: 'pro' });
  });

  it('never saves excluded data such as health readings', () => {
    const store = createMemoryStore();
    saveFrom(
      store,
      (client) => {
        client.setQueryData(['health', 'day'], { steps: 9000 });
        client.setQueryData(['coach', 'messages'], []);
      },
      { excludedKeyRoots: ['health'] },
    );
    const next = new QueryClient();
    restoreQueryCache(next, { store, clock: () => START, buster: 'v1' });
    expect(next.getQueryData(['health', 'day'])).toBeUndefined();
    expect(next.getQueryData(['coach', 'messages'])).toEqual([]);
  });

  it('drops a cache from another build or one that is too old', () => {
    const fill = (client: QueryClient) => client.setQueryData(['pro', 'plan'], { tier: 'pro' });
    const fromOldBuild = createMemoryStore();
    saveFrom(fromOldBuild, fill, { buster: 'v0' });
    const old = createMemoryStore();
    saveFrom(old, fill);

    const a = new QueryClient();
    restoreQueryCache(a, { store: fromOldBuild, clock: () => START, buster: 'v1' });
    const b = new QueryClient();
    restoreQueryCache(b, {
      store: old,
      clock: () => START + QUERY_CACHE_MAX_AGE_MS + 1,
      buster: 'v1',
    });
    expect(a.getQueryData(['pro', 'plan'])).toBeUndefined();
    expect(b.getQueryData(['pro', 'plan'])).toBeUndefined();
    expect(fromOldBuild.getString('query-cache')).toBeUndefined();
  });

  it('survives a corrupted cache', () => {
    const store = createMemoryStore();
    store.set('query-cache', '{not json');
    const client = new QueryClient();
    expect(() =>
      restoreQueryCache(client, { store, clock: () => START, buster: 'v1' }),
    ).not.toThrow();
    expect(store.getString('query-cache')).toBeUndefined();
  });
});
