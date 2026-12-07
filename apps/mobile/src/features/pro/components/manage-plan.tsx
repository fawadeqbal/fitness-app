import type { PlanState } from '@fitness/core';
import { Button, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useIsOnline } from '@/lib/query-network';

import { useManagePlan } from '../hooks/use-pro';
import { errorKey } from './error-key';

/** States where the payment needs fixing before anything else. */
const NEEDS_PAYMENT: readonly PlanState[] = ['grace', 'on_hold'];

/** One way to change plan, update the card or cancel: the provider's own page. */
export function ManagePlan({ state }: { state: PlanState }) {
  const { t } = useTranslation();
  const manage = useManagePlan();
  const isOnline = useIsOnline();
  return (
    <Stack gap="sm">
      <Button
        label={NEEDS_PAYMENT.includes(state) ? t('pro.manage.fixPayment') : t('pro.manage.action')}
        leadingIcon="settings"
        isLoading={manage.isPending}
        isDisabled={!isOnline}
        accessibilityHint={t('pro.offer.opensBrowser')}
        onPress={() => manage.mutate()}
      />
      <Text variant="label" tone="tertiary">
        {t('pro.manage.note')}
      </Text>
      {manage.error ? (
        <Text variant="label" tone="danger" accessibilityRole="alert">
          {t(errorKey(manage.error))}
        </Text>
      ) : null}
    </Stack>
  );
}
