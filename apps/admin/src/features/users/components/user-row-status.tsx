import type { AdminUser } from '@fitness/api';
import { useTranslation } from 'react-i18next';

import { Badge, BadgeList } from '@/ui';

export function UserStatus({ user }: { user: AdminUser }) {
  const { t } = useTranslation();
  return (
    <BadgeList>
      {user.suspendedAt === null ? (
        <Badge tone="success">{t('users.status.active')}</Badge>
      ) : (
        <Badge tone="danger">{t('users.status.suspended')}</Badge>
      )}
      {user.isAdmin ? <Badge tone="brand">{t('users.status.admin')}</Badge> : null}
    </BadgeList>
  );
}
