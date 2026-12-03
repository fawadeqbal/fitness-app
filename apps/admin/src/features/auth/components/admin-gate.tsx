import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Button, ErrorState, LoadingState } from '@/ui';

import { useIsAdmin, useSession, useSignOut } from '../hooks/use-auth';
import { SignInScreen } from '../screens/sign-in-screen';
import { CenteredCard } from './centered-card';

/**
 * Shows the panel only to signed-in admins. This is a convenience, not the security
 * boundary: every query is also refused by RLS and the admin_* functions for non-admins.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const session = useSession();
  const userId = session.status === 'signed_in' ? session.user.id : null;
  const isAdmin = useIsAdmin(userId);
  const signOut = useSignOut();

  if (session.status === 'loading')
    return (
      <CenteredCard title={t('gate.checking')}>
        <LoadingState />
      </CenteredCard>
    );
  if (session.status === 'signed_out') return <SignInScreen />;
  if (isAdmin.isPending)
    return (
      <CenteredCard title={t('gate.checking')}>
        <LoadingState />
      </CenteredCard>
    );
  if (isAdmin.isError) {
    return (
      <CenteredCard title={t('gate.checking')}>
        <ErrorState
          message={t(asMessageKey(isAdmin.error.messageKey))}
          onRetry={() => void isAdmin.refetch()}
        />
      </CenteredCard>
    );
  }
  if (!isAdmin.data) {
    return (
      <CenteredCard
        title={t('gate.deniedTitle')}
        body={t('gate.deniedBody', { email: session.user.email ?? '' })}
      >
        <Button onClick={() => signOut.mutate(undefined)}>{t('gate.signOut')}</Button>
      </CenteredCard>
    );
  }
  return children;
}
