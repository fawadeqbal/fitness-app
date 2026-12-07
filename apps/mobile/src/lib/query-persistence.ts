import {
  dehydrate,
  hydrate,
  type DehydratedState,
  type Query,
  type QueryClient,
} from '@tanstack/react-query';

import type { KeyValueStore } from './key-value-store';
import { reportError } from './report-error';

/**
 * The one offline cache for everything the app reads (rulebook: server data lives in TanStack
 * Query). Every successful query is saved on the device and put back on the next launch before
 * the first screen renders, so screens show the last known data at once, with or without
 * signal, and refresh in the background when they can.
 *
 * Writes do not go through here: user-owned rows go through offline collections and their sync
 * queues (lib/offline-collection.ts).
 */
export interface QueryPersistenceOptions {
  store: KeyValueStore;
  clock: () => number;
  /** Saved caches from another build are dropped: their shapes may have changed. */
  buster: string;
  /** Query key roots that must never be written to the device (e.g. data read live on it). */
  excludedKeyRoots?: readonly string[];
}

const CACHE_KEY = 'query-cache';
/** A cache older than this is more confusing than helpful. */
export const QUERY_CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
/** Saving is batched: one write per burst of query updates. */
export const QUERY_CACHE_SAVE_DELAY_MS = 1000;

interface SavedCache {
  readonly buster: string;
  readonly savedAt: number;
  readonly state: DehydratedState;
}

const isSavedCache = (value: unknown): value is SavedCache =>
  typeof value === 'object' &&
  value !== null &&
  'buster' in value &&
  'savedAt' in value &&
  'state' in value;

/** Puts the saved cache back into the client. Synchronous, so the first render already has it. */
export function restoreQueryCache(
  queryClient: QueryClient,
  { store, clock, buster }: QueryPersistenceOptions,
): void {
  const raw = store.getString(CACHE_KEY);
  if (raw === undefined) return;
  try {
    const saved: unknown = JSON.parse(raw);
    const isUsable =
      isSavedCache(saved) &&
      saved.buster === buster &&
      clock() - saved.savedAt <= QUERY_CACHE_MAX_AGE_MS;
    if (isUsable) hydrate(queryClient, saved.state);
    else store.remove(CACHE_KEY);
  } catch (error) {
    store.remove(CACHE_KEY);
    reportError(error);
  }
}

/** Saves the cache whenever queries change. Returns a function that stops saving. */
export function persistQueryCache(
  queryClient: QueryClient,
  { store, clock, buster, excludedKeyRoots = [] }: QueryPersistenceOptions,
): () => void {
  const excluded = new Set(excludedKeyRoots);
  const shouldDehydrateQuery = (query: Query) =>
    query.state.status === 'success' &&
    query.meta?.isPersisted !== false &&
    !excluded.has(String(query.queryKey[0]));
  let timer: ReturnType<typeof setTimeout> | null = null;
  const save = () => {
    timer = null;
    try {
      const saved: SavedCache = {
        buster,
        savedAt: clock(),
        state: dehydrate(queryClient, {
          shouldDehydrateQuery,
          shouldDehydrateMutation: () => false,
        }),
      };
      store.set(CACHE_KEY, JSON.stringify(saved));
    } catch (error) {
      reportError(error);
    }
  };
  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'added' && event.type !== 'removed' && event.type !== 'updated') return;
    if (timer === null) timer = setTimeout(save, QUERY_CACHE_SAVE_DELAY_MS);
  });
  return () => {
    unsubscribe();
    if (timer !== null) clearTimeout(timer);
  };
}
