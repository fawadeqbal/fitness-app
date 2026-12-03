import type { AdminUser } from '@fitness/api';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog, TextField } from '@/ui';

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
  const close = () => {
    setTyped('');
    onCancel();
  };
  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={t('users.deleteConfirmTitle', { email: user.email })}
      body={t('users.deleteConfirmBody')}
      confirmLabel={t('users.deleteAction')}
      isConfirmDisabled={typed.trim().toLowerCase() !== user.email.toLowerCase()}
      onConfirm={() => {
        setTyped('');
        onConfirm();
      }}
      onCancel={close}
    >
      <TextField
        label={t('users.deleteConfirmLabel')}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoComplete="off"
      />
    </ConfirmDialog>
  );
}
