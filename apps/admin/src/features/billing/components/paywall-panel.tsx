import type { PlanSettings } from '@fitness/core';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Panel, Switch, useToast } from '@/ui';

import { useSavePlanSettings } from '../hooks/use-plans';
import styles from './billing.module.css';

/** The one switch between today's app (everything open) and Free vs Pro with prices. */
export function PaywallPanel({
  settings,
  hasPriceOnSale,
}: {
  settings: PlanSettings;
  hasPriceOnSale: boolean;
}) {
  const { t } = useTranslation();
  const toast = useToast();
  const save = useSavePlanSettings();

  const toggle = (isOn: boolean) =>
    save.mutate(
      { paywallEnabled: isOn },
      {
        onSuccess: () =>
          toast({
            message: t(isOn ? 'plans.paywallOnToast' : 'plans.paywallOffToast'),
            onUndo: () => save.mutate({ paywallEnabled: !isOn }),
          }),
      },
    );

  return (
    <Panel title={t('plans.paywallTitle')}>
      <div className={styles.rows}>
        <Switch
          label={t('plans.paywall')}
          hint={t('plans.paywallHint')}
          isOn={settings.paywallEnabled}
          onChange={toggle}
          isDisabled={save.isPending}
        />
        {settings.paywallEnabled && !hasPriceOnSale ? (
          <p role="status" className={styles.warning}>
            {t('plans.noPriceOnSale')}
          </p>
        ) : null}
        {save.error ? (
          <p role="alert" className={styles.error}>
            {t(asMessageKey(save.error.messageKey))}
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
