import { planView, primaryPlanAction, type MyPlan } from '@fitness/core';
import { EmptyState, ErrorState, Screen, Skeleton } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { OfflineNotice } from '@/features/offline';

import { ManagePlan } from '../components/manage-plan';
import { PlanStatusCard } from '../components/plan-status-card';
import { ProOffer } from '../components/pro-offer';
import { useMyPlan, usePlanRefreshOnReturn } from '../hooks/use-pro';

/**
 * Your plan: what you have now, and one main action. Subscribe (paywall on, no Pro), manage
 * (a plan that still matters, payment problems included) or nothing (everything is free).
 */
export function PlanScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const plan = useMyPlan();
  usePlanRefreshOnReturn();
  return (
    <Screen title={t('pro.title')} onBack={router.back} backLabel={t('common.back')}>
      <OfflineNotice message={t('offline.payments')} />
      {plan.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={6} /> : null}
      {plan.isError ? (
        <ErrorState
          message={t('pro.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void plan.refetch()}
        />
      ) : null}
      {plan.data ? <PlanDetails plan={plan.data} onCheckAgain={() => void plan.refetch()} /> : null}
    </Screen>
  );
}

function PlanDetails({ plan, onCheckAgain }: { plan: MyPlan; onCheckAgain: () => void }) {
  const { t } = useTranslation();
  const view = planView(plan);
  const action = primaryPlanAction(plan);
  return (
    <>
      {view.kind === 'free' ? null : <PlanStatusCard view={view} />}
      {action === 'subscribe' ? <ProOffer plan={plan} onCheckAgain={onCheckAgain} /> : null}
      {action === 'manage' && plan.subscription ? (
        <ManagePlan state={plan.subscription.state} />
      ) : null}
      {action === 'none' && view.kind === 'free' ? (
        <EmptyState icon="premium" title={t('pro.allFree.title')} body={t('pro.allFree.body')} />
      ) : null}
    </>
  );
}
