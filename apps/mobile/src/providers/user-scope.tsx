import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { useSession } from '@/features/auth';
import { HabitReminderSync } from '@/features/motivation';
import { RetentionTracker } from '@/features/retention';
import { useSyncEngine } from '@/features/workout-player';
import { now } from '@/lib/clock';
import { persistQueryCache, restoreQueryCache } from '@/lib/query-persistence';

import { RepositoriesProvider, type QueryCacheSettings, type Repositories } from './repositories';

interface UserScopeProps {
  createRepositories: (userId: string) => Repositories;
  children: ReactNode;
}

/**
 * Gives signed-in screens the signed-in user's repositories and starts their sync.
 * Switching accounts swaps the whole data layer (and sign-in/out clears cached queries), so one
 * user's data never shows, or syncs, under another.
 */
export function UserScope({ createRepositories, children }: UserScopeProps) {
  const session = useSession();
  const userId = session.status === 'signed_in' ? session.user.id : null;
  const repositories = useMemo(
    () => (userId ? createRepositories(userId) : null),
    [createRepositories, userId],
  );

  if (!repositories) return children;
  return (
    <RepositoriesProvider key={userId} value={repositories}>
      <SavedQueryCache settings={repositories.queryCache}>
        <SyncEngine />
        <HabitReminderSync />
        <RetentionTracker />
        {children}
      </SavedQueryCache>
    </RepositoriesProvider>
  );
}

function SyncEngine() {
  useSyncEngine();
  return null;
}

/**
 * Health Connect is already the store for health data on the phone: its reads are never copied
 * into the saved cache.
 */
const UNSAVED_QUERY_ROOTS = ['health'] as const;

/**
 * Offline first: puts this user's saved query cache back before the first screen renders, then
 * keeps saving it, so every screen opens with the last known data with or without signal.
 */
function SavedQueryCache({
  settings,
  children,
}: {
  settings: QueryCacheSettings | null;
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  // Lazy state runs once, before children render: a synchronous restore (MMKV is synchronous).
  useState(() => {
    if (settings) restoreQueryCache(queryClient, { ...settings, clock: now });
    return null;
  });
  // Saving on change is a subscription to the query cache, an external system.
  useEffect(
    () =>
      settings
        ? persistQueryCache(queryClient, {
            ...settings,
            clock: now,
            excludedKeyRoots: UNSAVED_QUERY_ROOTS,
          })
        : undefined,
    [queryClient, settings],
  );
  return children;
}
