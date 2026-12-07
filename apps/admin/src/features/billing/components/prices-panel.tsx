import type { PlanPrice } from '@fitness/core';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  LoadingState,
  Muted,
  Panel,
  useToast,
  type Column,
} from '@/ui';

import { usePlanText } from '../hooks/use-plan-text';
import { usePrices, useSetPriceOnSale } from '../hooks/use-plans';
import styles from './billing.module.css';
import { PriceDrawer } from './price-drawer';

/** Every price, with one tap to put it on sale or stop selling it (undo in the toast). */
export function PricesPanel() {
  const { t } = useTranslation();
  const text = usePlanText();
  const toast = useToast();
  const prices = usePrices();
  const setOnSale = useSetPriceOnSale();
  const [isAdding, setAdding] = useState(false);
  const all = prices.data ?? [];

  const toggle = (price: PlanPrice) => {
    const isOnSale = !price.isActive;
    // Putting a price on sale takes the plan's current one (same provider) off sale.
    const previous = all.find(
      (p) => p.isActive && p.planId === price.planId && p.provider === price.provider,
    );
    const words = {
      plan: text.planName(price.planId),
      price: text.money(price.amount, price.currency),
    };
    setOnSale.mutate(
      { priceId: price.id, isOnSale },
      {
        onSuccess: () =>
          toast({
            message: t(isOnSale ? 'plans.onSaleToast' : 'plans.offSaleToast', words),
            onUndo: () =>
              setOnSale.mutate(
                isOnSale && previous
                  ? { priceId: previous.id, isOnSale: true }
                  : { priceId: price.id, isOnSale: !isOnSale },
              ),
          }),
      },
    );
  };

  const columns: ReadonlyArray<Column<PlanPrice>> = [
    { key: 'plan', header: t('plans.columns.plan'), cell: (p) => text.planName(p.planId) },
    {
      key: 'price',
      header: t('plans.columns.price'),
      cell: (p) => text.money(p.amount, p.currency),
      isNumeric: true,
    },
    {
      key: 'provider',
      header: t('plans.columns.provider'),
      cell: (p) => text.providerName(p.provider),
    },
    { key: 'id', header: t('plans.columns.priceId'), cell: (p) => <bdi>{p.providerPriceId}</bdi> },
    {
      key: 'status',
      header: t('plans.columns.status'),
      cell: (p) =>
        p.isActive ? (
          <Badge tone="success">{t('plans.onSale')}</Badge>
        ) : (
          <Badge>{t('plans.offSale')}</Badge>
        ),
    },
    {
      key: 'actions',
      header: t('plans.columns.actions'),
      cell: (p) => {
        const words = { plan: text.planName(p.planId), price: text.money(p.amount, p.currency) };
        return (
          <Button
            variant="ghost"
            aria-label={t(p.isActive ? 'plans.stopSellingLabel' : 'plans.putOnSaleLabel', words)}
            onClick={() => toggle(p)}
            disabled={setOnSale.isPending}
          >
            {p.isActive ? t('plans.stopSelling') : t('plans.putOnSale')}
          </Button>
        );
      },
    },
  ];

  return (
    <Panel
      title={t('plans.pricesTitle')}
      action={
        <Button icon="add" onClick={() => setAdding(true)}>
          {t('plans.addPrice')}
        </Button>
      }
      isFlush
    >
      <div className={styles.panelNote}>
        <Muted>{t('plans.pricesNote')}</Muted>
      </div>
      {setOnSale.error ? (
        <p role="alert" className={styles.panelError}>
          {t(asMessageKey(setOnSale.error.messageKey))}
        </p>
      ) : null}
      {prices.isPending ? <LoadingState /> : null}
      {prices.isError ? (
        <ErrorState
          message={t(asMessageKey(prices.error.messageKey))}
          onRetry={() => void prices.refetch()}
        />
      ) : null}
      {prices.data?.length === 0 ? (
        <EmptyState title={t('plans.pricesEmpty')} note={t('plans.pricesEmptyNote')} />
      ) : null}
      {all.length > 0 ? (
        <DataTable
          caption={t('plans.pricesTitle')}
          columns={columns}
          rows={all}
          rowKey={(p) => p.id}
        />
      ) : null}
      <PriceDrawer key={String(isAdding)} isOpen={isAdding} onClose={() => setAdding(false)} />
    </Panel>
  );
}
