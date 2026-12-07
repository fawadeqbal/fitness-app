import { isPlanShown, planView } from '@fitness/core';
import { ListRow } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useEntitlements } from '../hooks/use-pro';
import { usePlanText } from '../hooks/use-plan-text';

/** "Your plan" with its status, in a list. Hidden while the paywall is off and there's no plan. */
export function PlanRow() {
  const { t } = useTranslation();
  const router = useRouter();
  const plan = useEntitlements();
  const text = usePlanText();
  if (!isPlanShown(plan)) return null;
  return (
    <ListRow
      isFlat
      icon="premium"
      title={t('pro.row')}
      value={text.status(planView(plan))}
      onPress={() => router.push('/pro')}
    />
  );
}
