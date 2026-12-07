import { isPlanShown, planView } from '@fitness/core';
import { ListRow } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useEntitlements } from '../hooks/use-pro';
import { usePlanText } from '../hooks/use-plan-text';
import { ProNudge } from './pro-nudge';

/**
 * "Your plan" with its status, as its own card on You. Free (with the paywall on) gets a kind
 * pointer to Pro instead. Hidden while the paywall is off and there's no plan.
 */
export function PlanRow() {
  const { t } = useTranslation();
  const router = useRouter();
  const plan = useEntitlements();
  const text = usePlanText();
  if (!isPlanShown(plan)) return null;
  const view = planView(plan);
  if (view.kind === 'free') return <ProNudge message={t('pro.nudge.you')} />;
  return (
    <ListRow
      icon="premium"
      iconBadge="xp"
      title={t('pro.row')}
      value={text.status(view)}
      onPress={() => router.push('/pro')}
    />
  );
}
