import { useMemo, type ReactNode } from 'react';

import { useSession } from '@/features/auth';
import { HabitReminderSync } from '@/features/motivation';
import { RetentionTracker } from '@/features/retention';
import { useSyncEngine } from '@/features/workout-player';

import { RepositoriesProvider, type Repositories } from './repositories';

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
      <SyncEngine />
      <HabitReminderSync />
      <RetentionTracker />
      {children}
    </RepositoriesProvider>
  );
}

function SyncEngine() {
  useSyncEngine();
  return null;
}
