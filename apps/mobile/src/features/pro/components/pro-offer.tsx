import { hasTrialOffer, priceFor, trialEndFor, type MyPlan, type ProPlanId } from '@fitness/core';
import {
  Button,
  EmptyState,
  ErrorState,
  Icon,
  Segmented,
  Skeleton,
  Stack,
  Text,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';

import { PAYMENT_PROVIDER } from '../api/pro-repository';
import { useIsOnline } from '@/lib/query-network';

import { useCheckout, useProOffer } from '../hooks/use-pro';
import { usePlanText } from '../hooks/use-plan-text';
import { errorKey } from './error-key';
import { PriceCard } from './price-card';

/** Yearly first: the better deal leads. */
const OFFER_ORDER: readonly ProPlanId[] = ['pro_yearly', 'pro_monthly'];

interface ProOfferProps {
  plan: MyPlan;
  /** Reads the plan again, for someone back from paying before it shows. */
  onCheckAgain: () => void;
}

/** What Pro gives and costs, a choice of yearly or monthly, and the way to the payment page. */
export function ProOffer({ plan, onCheckAgain }: ProOfferProps) {
  const { t } = useTranslation();
  const text = usePlanText();
  const offer = useProOffer(true);
  const checkout = useCheckout();
  const isOnline = useIsOnline();
  const [picked, setPicked] = useState<ProPlanId | null>(null);

  if (offer.isPending) return <Skeleton accessibilityLabel={t('common.loading')} lines={5} />;
  if (offer.isError) {
    return (
      <ErrorState
        message={t('pro.offer.loadError')}
        retryLabel={t('common.retry')}
        onRetry={() => void offer.refetch()}
      />
    );
  }
  const { prices, settings } = offer.data;
  const forSale = OFFER_ORDER.flatMap((planId) => {
    const price = priceFor(prices, planId, PAYMENT_PROVIDER);
    return price ? [price] : [];
  });
  const chosen = forSale.find((price) => price.planId === picked) ?? forSale[0];
  if (!chosen) {
    return (
      <EmptyState icon="premium" title={t('pro.offer.title')} body={t('pro.offer.notOnSale')} />
    );
  }
  const isTrial = hasTrialOffer(plan);
  const price = t(`pro.offer.price.${chosen.planId}`, {
    price: text.money(chosen.amount, chosen.currency),
  });

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Text variant="headline" accessibilityRole="header">
          {isTrial ? t('pro.offer.trialTitle', { count: plan.trialDays }) : t('pro.offer.title')}
        </Text>
        <Text variant="body" tone="secondary">
          {t('pro.offer.body')}
        </Text>
      </Stack>
      <Stack gap="sm">
        <Benefit text={t('pro.offer.coach', { count: settings.proCoachRepliesPerDay })} />
        <Benefit text={t('pro.offer.history', { count: settings.freeHistoryDays })} />
      </Stack>
      {forSale.length > 1 ? (
        <Segmented
          label={t('pro.offer.choose')}
          options={forSale.map((p) => ({
            value: p.planId,
            label: t(`pro.offer.choices.${p.planId}`),
          }))}
          value={chosen.planId}
          onChange={setPicked}
        />
      ) : null}
      <PriceCard
        price={price}
        chosen={chosen}
        monthly={priceFor(prices, 'pro_monthly', PAYMENT_PROVIDER)}
      />
      <Button
        label={
          isTrial ? t('pro.offer.startTrial', { count: plan.trialDays }) : t('pro.offer.continue')
        }
        leadingIcon="premium"
        isLoading={checkout.isPending}
        isDisabled={!isOnline}
        accessibilityHint={t('pro.offer.opensBrowser')}
        onPress={() => checkout.mutate(chosen.planId)}
      />
      {checkout.error ? (
        <Text variant="label" tone="danger" accessibilityRole="alert">
          {t(errorKey(checkout.error))}
        </Text>
      ) : null}
      <Text variant="label" tone="tertiary">
        {isTrial
          ? t('pro.offer.trialTerms', {
              date: text.date(trialEndFor(now(), plan.trialDays)),
              price,
            })
          : t('pro.offer.terms', { price })}{' '}
        {t('pro.offer.secure')}
      </Text>
      {checkout.isSuccess ? (
        <Stack gap="sm">
          <Text variant="callout" tone="secondary" accessibilityLiveRegion="polite">
            {t('pro.offer.returned')}
          </Text>
          <Button label={t('pro.offer.checkAgain')} variant="secondary" onPress={onCheckAgain} />
        </Stack>
      ) : null}
    </Stack>
  );
}

function Benefit({ text }: { text: string }) {
  return (
    <Stack direction="row" gap="sm" align="center">
      <Icon name="checkCircle" tone="success" isFilled />
      <Stack grow>
        <Text variant="bodyMedium">{text}</Text>
      </Stack>
    </Stack>
  );
}
