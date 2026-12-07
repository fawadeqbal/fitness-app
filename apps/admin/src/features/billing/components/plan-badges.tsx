import type { PlanState } from '@fitness/core';
import { useTranslation } from 'react-i18next';

import { Badge, BadgeList, type Tone } from '@/ui';

const STATE_TONE: Readonly<Record<PlanState, Tone>> = {
  trial: 'info',
  active: 'success',
  cancelled: 'warning',
  grace: 'warning',
  on_hold: 'danger',
  paused: 'neutral',
  pending: 'neutral',
  expired: 'neutral',
};

/** A plan's state, a running gift and test mode, always in words (never colour alone). */
export function PlanBadges({
  state,
  hasGift = false,
  isTest = false,
}: {
  state: PlanState | null;
  hasGift?: boolean;
  isTest?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <BadgeList>
      {state === null ? null : (
        <Badge tone={STATE_TONE[state]}>{t(`billing.state.${state}`)}</Badge>
      )}
      {hasGift ? <Badge tone="brand">{t('billing.gift')}</Badge> : null}
      {isTest ? <Badge>{t('billing.test')}</Badge> : null}
    </BadgeList>
  );
}
