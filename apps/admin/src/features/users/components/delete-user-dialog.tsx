import type { AdminUser } from '@fitness/api';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog, TextField } from '@/ui';

/** A guest has no email, so the admin types the start of their account ID instead. */
const GUEST_CODE_LENGTH = 8;

/** Account deletion cannot be undone, so the admin types the email to confirm. */
export function DeleteUserDialog({
  user,
  isOpen,
  onConfirm,
  onCancel,
}: {
  user: AdminUser;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [typed, setTyped] = useState('');
  const guestCode = user.id.slice(0, GUEST_CODE_LENGTH);
  const expected = user.email ?? guestCode;
  const close = () => {
    setTyped('');
    onCancel();
  };
  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={t('users.deleteConfirmTitle', { email: user.email ?? t('users.guest') })}
      body={t('users.deleteConfirmBody')}
      confirmLabel={t('users.deleteAction')}
      isConfirmDisabled={typed.trim().toLowerCase() !== expected.toLowerCase()}
      onConfirm={() => {
        setTyped('');
        onConfirm();
      }}
      onCancel={close}
    >
      <TextField
        label={
          user.email === null
            ? t('users.deleteConfirmGuestLabel', { code: guestCode })
            : t('users.deleteConfirmLabel')
        }
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoComplete="off"
      />
    </ConfirmDialog>
  );
}
