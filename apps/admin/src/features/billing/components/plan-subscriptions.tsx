import type { AdminSubscription } from '@fitness/api';
import { useTranslation } from 'react-i18next';

import { Muted } from '@/ui';

import { usePlanText } from '../hooks/use-plan-text';
import { planDateLine } from '../plan-lines';
import styles from './billing.module.css';
import { PlanBadges } from './plan-badges';

/** Every subscription the person has had, latest first, with the provider's id to look it up. */
export function PlanSubscriptions({
  subscriptions,
}: {
  subscriptions: readonly AdminSubscription[];
}) {
  const { t } = useTranslation();
  const text = usePlanText();
  return (
    <div className={styles.group}>
      <h4 className={styles.groupTitle}>{t('personPlan.subscriptions')}</h4>
      {subscriptions.length === 0 ? (
        <Muted>{t('personPlan.noSubscriptions')}</Muted>
      ) : (
        <ul className={styles.items}>
          {subscriptions.map((s) => {
            const when = text.dateLine(planDateLine({ ...s, giftEndsAt: null }));
            return (
              <li key={s.id} className={styles.item}>
                <div className={styles.itemTop}>
                  <span>{text.planName(s.planId)}</span>
                  <PlanBadges state={s.state} isTest={s.isTest} />
                </div>
                {when === null ? null : <p className={styles.line}>{when}</p>}
                {s.nextPlanId === null || s.nextChangeAt === null ? null : (
                  <p className={styles.line}>
                    {t('personPlan.switches', {
                      plan: text.planName(s.nextPlanId),
                      date: text.date(s.nextChangeAt),
                    })}
                  </p>
                )}
                <p className={styles.line}>
                  {t('personPlan.providerId', {
                    provider: text.providerName(s.provider),
                    id: s.providerSubscriptionId,
                  })}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
