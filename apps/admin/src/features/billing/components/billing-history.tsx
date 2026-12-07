import type { BillingHistoryEntry } from '@fitness/api';
import { useTranslation } from 'react-i18next';

import { Muted } from '@/ui';

import { usePlanText } from '../hooks/use-plan-text';
import styles from './billing.module.css';
import { PlanBadges } from './plan-badges';

/** Payments, refunds and plan changes the providers reported, newest first. */
export function BillingHistory({ events }: { events: readonly BillingHistoryEntry[] }) {
  const { t } = useTranslation();
  const text = usePlanText();
  return (
    <div className={styles.group}>
      <h4 className={styles.groupTitle}>{t('personPlan.history')}</h4>
      {events.length === 0 ? (
        <Muted>{t('personPlan.noHistory')}</Muted>
      ) : (
        <ul className={styles.items}>
          {events.map((event) => (
            <li key={event.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span>{t(`personPlan.kind.${event.kind}`)}</span>
                {event.amount === null || event.currency === null ? null : (
                  <span>{text.money(event.amount, event.currency)}</span>
                )}
              </div>
              <p className={styles.line}>
                {[
                  text.date(event.occurredAt),
                  event.planId === null ? null : text.planName(event.planId),
                  text.providerName(event.provider),
                ]
                  .filter((part) => part !== null)
                  .join(' · ')}
              </p>
              {event.isTest ? <PlanBadges state={null} isTest /> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
