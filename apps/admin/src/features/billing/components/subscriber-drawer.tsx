import type { Subscriber } from '@fitness/api';
import { useTranslation } from 'react-i18next';

import { Drawer, Muted } from '@/ui';

import { PersonPlanSection } from './person-plan';

/** A person's whole Pro story, opened from the Subscriptions list. */
export function SubscriberDrawer({
  subscriber,
  onClose,
}: {
  subscriber: Subscriber | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  if (!subscriber)
    return (
      <Drawer isOpen={false} title={t('subscriptions.detailTitle')} onClose={onClose}>
        {null}
      </Drawer>
    );
  return (
    <Drawer isOpen title={subscriber.displayName ?? subscriber.email} onClose={onClose}>
      <Muted>{subscriber.email}</Muted>
      <PersonPlanSection userId={subscriber.userId} />
    </Drawer>
  );
}
