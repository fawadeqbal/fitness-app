import { perMonth, yearlySavingsPercent, type PlanPrice } from '@fitness/core';
import { Card, Pill, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { usePlanText } from '../hooks/use-plan-text';

interface PriceCardProps {
  price: string;
  chosen: PlanPrice;
  /** The monthly price, to show what the yearly plan saves. */
  monthly: PlanPrice | null;
}

/** The chosen plan's price, with what the yearly plan comes to each month and saves. */
export function PriceCard({ price, chosen, monthly }: PriceCardProps) {
  const { t } = useTranslation();
  const text = usePlanText();
  const isYearly = chosen.planId === 'pro_yearly';
  const savings =
    isYearly && monthly?.currency === chosen.currency
      ? yearlySavingsPercent(monthly.amount, chosen.amount)
      : 0;
  return (
    <Card variant="brand" padding="md">
      <Stack gap="xs">
        {savings > 0 ? <Pill tone="surface">{t('pro.offer.bestValue')}</Pill> : null}
        <Text variant="title">{price}</Text>
        {isYearly ? (
          <Text variant="callout" tone="secondary">
            {t(savings > 0 ? 'pro.offer.yearlySaving' : 'pro.offer.yearlyPerMonth', {
              price: text.money(perMonth(chosen.amount), chosen.currency),
              percent: savings,
            })}
          </Text>
        ) : (
          <Text variant="callout" tone="secondary">
            {t('pro.offer.monthlyNote')}
          </Text>
        )}
      </Stack>
    </Card>
  );
}
