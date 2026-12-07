import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Badge, ErrorState, LoadingState } from '@/ui';

import { usePersonPlan } from '../hooks/use-subscriptions';
import styles from './billing.module.css';
import { BillingHistory } from './billing-history';
import { GiftProForm } from './gift-pro-form';
import { PlanGifts } from './plan-gifts';
import { PlanSubscriptions } from './plan-subscriptions';

/**
 * One person's Pro: whether they have it, their subscriptions, gifts (give, end, undo) and money
 * history. Shown in the Subscriptions drawer and in the Users drawer.
 */
export function PersonPlanSection({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const titleId = useId();
  const plan = usePersonPlan(userId);
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.sectionHeader}>
        <h3 id={titleId} className={styles.sectionTitle}>
          {t('personPlan.title')}
        </h3>
        {plan.data ? (
          <Badge tone={plan.data.isPro ? 'success' : 'neutral'}>
            {plan.data.isPro ? t('personPlan.hasPro') : t('personPlan.free')}
          </Badge>
        ) : null}
      </div>
      {plan.isPending ? <LoadingState /> : null}
      {plan.isError ? (
        <ErrorState
          message={t(asMessageKey(plan.error.messageKey))}
          onRetry={() => void plan.refetch()}
        />
      ) : null}
      {plan.data ? (
        <>
          <PlanSubscriptions subscriptions={plan.data.subscriptions} />
          <PlanGifts gifts={plan.data.gifts} />
          <GiftProForm userId={userId} />
          <BillingHistory events={plan.data.events} />
        </>
      ) : null}
    </section>
  );
}
