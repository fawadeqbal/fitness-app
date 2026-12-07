import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { ErrorState, LoadingState, PageHeader, Panel, Stack, useToast } from '@/ui';

import { LimitsForm } from '../components/limits-form';
import { PaywallPanel } from '../components/paywall-panel';
import { PricesPanel } from '../components/prices-panel';
import { usePlanText } from '../hooks/use-plan-text';
import { usePlanSettings, usePrices, useSavePlanSettings } from '../hooks/use-plans';
import { toLimitsForm } from '../schemas';

/** The paywall switch, what each plan gets, and what Pro costs with each payment provider. */
export function PlansScreen() {
  const { t } = useTranslation();
  const text = usePlanText();
  const settings = usePlanSettings();
  const prices = usePrices();
  const save = useSavePlanSettings();
  const toast = useToast();
  const current = settings.data;
  const hasPriceOnSale = (prices.data ?? []).some((p) => p.isActive);

  return (
    <Stack>
      <PageHeader title={t('plans.title')} description={t('plans.description')} />
      {settings.isPending ? (
        <Panel>
          <LoadingState />
        </Panel>
      ) : null}
      {settings.isError ? (
        <Panel>
          <ErrorState
            message={t(asMessageKey(settings.error.messageKey))}
            onRetry={() => void settings.refetch()}
          />
        </Panel>
      ) : null}
      {current ? (
        <>
          <PaywallPanel settings={current} hasPriceOnSale={hasPriceOnSale} />
          <LimitsForm
            // Remount when the stored limits change (a save or an undo), not on a paywall switch.
            key={Object.values(toLimitsForm(current)).join(':')}
            initial={toLimitsForm(current)}
            isSaving={save.isPending}
            failure={save.error ? t(asMessageKey(save.error.messageKey)) : null}
            footnote={
              current.updatedAt === null
                ? null
                : t('plans.lastChanged', { when: text.date(current.updatedAt) })
            }
            onSubmit={(values) =>
              save.mutate(values, {
                onSuccess: () =>
                  toast({
                    message: t('plans.limitsSavedToast'),
                    onUndo: () => save.mutate(toLimitsForm(current)),
                  }),
              })
            }
          />
        </>
      ) : null}
      <PricesPanel />
    </Stack>
  );
}
