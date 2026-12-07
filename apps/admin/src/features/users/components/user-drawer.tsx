import type { AdminUser } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSession } from '@/features/auth';
import { PersonPlanSection } from '@/features/billing';
import { formatDate, formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { Button, Drawer, Muted, TextField, useToast } from '@/ui';

import { useDeleteUser, useSetAdmin, useSetSuspended } from '../hooks/use-users';
import { DeleteUserDialog } from './delete-user-dialog';
import { UserStatus } from './user-row-status';
import styles from './user-drawer.module.css';

const REASON_MAX = 500;

export function UserDrawer({ user, onClose }: { user: AdminUser | null; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const session = useSession();
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [isConfirmingDelete, setConfirmingDelete] = useState(false);
  const setSuspended = useSetSuspended();
  const setAdmin = useSetAdmin();
  const deleteUser = useDeleteUser();
  const failure = setSuspended.error ?? setAdmin.error ?? deleteUser.error;

  if (!user)
    return (
      <Drawer isOpen={false} title={t('users.detailTitle')} onClose={onClose}>
        {null}
      </Drawer>
    );
  const isSelf = session.status === 'signed_in' && session.user.id === user.id;
  const isSuspended = user.suspendedAt !== null;
  const contact = user.email ?? t('users.guest');

  const toggleSuspended = () => {
    const next = !isSuspended;
    setSuspended.mutate(
      { userId: user.id, isSuspended: next, reason },
      {
        onSuccess: () => {
          setReason('');
          toast({
            message: t(next ? 'users.suspendedToast' : 'users.unsuspendedToast', {
              email: contact,
            }),
            onUndo: () => setSuspended.mutate({ userId: user.id, isSuspended: !next, reason: '' }),
          });
        },
      },
    );
  };
  const toggleAdmin = () => {
    const next = !user.isAdmin;
    setAdmin.mutate(
      { userId: user.id, isAdmin: next },
      {
        onSuccess: () =>
          toast({
            message: t(next ? 'users.adminToast' : 'users.removeAdminToast', { email: contact }),
            onUndo: () => setAdmin.mutate({ userId: user.id, isAdmin: !next }),
          }),
      },
    );
  };
  const confirmDelete = () => {
    setConfirmingDelete(false);
    deleteUser.mutate(
      { userId: user.id },
      {
        onSuccess: () => {
          toast({ message: t('users.deletedToast', { email: contact }) });
          onClose();
        },
      },
    );
  };

  return (
    <Drawer isOpen title={user.displayName ?? contact} onClose={onClose}>
      <dl className={styles.list}>
        <dt className={styles.term}>{t('users.columns.user')}</dt>
        <dd className={styles.value}>{contact}</dd>
        <dt className={styles.term}>{t('users.columns.status')}</dt>
        <dd className={styles.value}>
          <UserStatus user={user} />
        </dd>
        <dt className={styles.term}>{t('users.columns.joined')}</dt>
        <dd className={styles.value}>{formatDate(user.joinedAt, locale)}</dd>
        <dt className={styles.term}>{t('users.columns.workouts')}</dt>
        <dd className={styles.value}>{formatNumber(user.workoutCount, locale)}</dd>
        <dt className={styles.term}>{t('users.columns.lastWorkout')}</dt>
        <dd className={styles.value}>
          {user.lastWorkoutAt === null ? t('common.never') : formatDate(user.lastWorkoutAt, locale)}
        </dd>
        <dt className={styles.term}>{t('users.language')}</dt>
        <dd className={styles.value}>
          {user.locale === 'ur' ? t('common.urdu') : t('common.english')}
        </dd>
      </dl>

      {failure ? (
        <p role="alert" className={styles.error}>
          {t(asMessageKey(failure.messageKey))}
        </p>
      ) : null}
      {isSelf ? <Muted>{t('users.selfNote')}</Muted> : null}

      <section className={styles.section} aria-labelledby="user-admin-access">
        <h3 id="user-admin-access" className={styles.sectionTitle}>
          {t('users.adminAccess')}
        </h3>
        <Muted>{t('users.adminAccessNote')}</Muted>
        <Button onClick={toggleAdmin} disabled={isSelf || setAdmin.isPending}>
          {user.isAdmin ? t('users.removeAdmin') : t('users.makeAdmin')}
        </Button>
      </section>

      <section className={styles.section} aria-labelledby="user-suspension">
        <h3 id="user-suspension" className={styles.sectionTitle}>
          {t('users.suspension')}
        </h3>
        <Muted>{t('users.suspensionNote')}</Muted>
        {isSuspended ? null : (
          <TextField
            label={t('users.suspendReason')}
            value={reason}
            maxLength={REASON_MAX}
            onChange={(event) => setReason(event.target.value)}
            disabled={isSelf}
          />
        )}
        <Button onClick={toggleSuspended} disabled={isSelf || setSuspended.isPending}>
          {isSuspended ? t('users.unsuspend') : t('users.suspend')}
        </Button>
      </section>

      <PersonPlanSection userId={user.id} />

      <section className={styles.section} aria-labelledby="user-delete">
        <h3 id="user-delete" className={styles.sectionTitle}>
          {t('users.deleteSection')}
        </h3>
        <Muted>{t('users.deleteNote')}</Muted>
        <Button
          variant="danger"
          onClick={() => setConfirmingDelete(true)}
          disabled={isSelf || deleteUser.isPending}
        >
          {t('users.deleteAction')}
        </Button>
      </section>

      <DeleteUserDialog
        user={user}
        isOpen={isConfirmingDelete}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Drawer>
  );
}
