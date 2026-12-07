import type { PlanSubscription, PlanView } from '@fitness/core';
import { Card, Pill, Stack, Text, type PillTone } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { usePlanText } from '../hooks/use-plan-text';

export type ShownPlanView = Exclude<PlanView, { kind: 'free' }>;

const TONE: Readonly<Record<ShownPlanView['kind'], PillTone>> = {
  gift: 'brand',
  trial: 'brand',
  active: 'success',
  cancelled: 'neutral',
  grace: 'warning',
  on_hold: 'warning',
  paused: 'neutral',
  pending: 'neutral',
  expired: 'neutral',
};

/** The date a state's line talks about: when Pro stops for a failed renewal, else the period end. */
const dateOf = (subscription: PlanSubscription): number =>
  subscription.state === 'grace'
    ? (subscription.graceEndsAt ?? subscription.periodEndsAt)
    : subscription.periodEndsAt;

/** The plan the person has: its name, a status in words and the date that matters. */
export function PlanStatusCard({ view }: { view: ShownPlanView }) {
  const { t } = useTranslation();
  const text = usePlanText();
  const lines: string[] = [];
  if (view.kind === 'gift') {
    lines.push(t('pro.lines.gift', { date: text.date(view.endsAt) }));
  } else {
    lines.push(t(`pro.lines.${view.kind}`, { date: text.date(dateOf(view.subscription)) }));
    const { nextPlanId, nextChangeAt } = view.subscription;
    if (view.kind !== 'expired' && nextPlanId && nextChangeAt !== null) {
      lines.push(
        t('pro.lines.nextPlan', { plan: text.planName(nextPlanId), date: text.date(nextChangeAt) }),
      );
    }
  }
  const name = text.planName(view.kind === 'gift' ? null : view.subscription.planId);
  return (
    <Card>
      <Stack gap="sm">
        <Stack direction="row" gap="sm" align="center" justify="between" wrap>
          <Text variant="title" accessibilityRole="header">
            {name}
          </Text>
          <Pill tone={TONE[view.kind]}>{text.status(view)}</Pill>
        </Stack>
        {lines.map((line) => (
          <Text key={line} variant="callout" tone="secondary">
            {line}
          </Text>
        ))}
      </Stack>
    </Card>
  );
}
