import type { ProPlanId } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { useTranslation } from 'react-i18next';

import { formatDate, formatMoney } from '@/lib/format';

import type { PlanDateLine } from '../plan-lines';
import { isPriceProvider } from '../schemas';

/** How plans, providers, money and plan dates read on screen, in the panel's language. */
export function usePlanText() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  return {
    locale,
    date: (at: number) => formatDate(at, locale),
    money: (amount: number, currency: string) => formatMoney(amount, currency, locale),
    planName: (planId: ProPlanId | null) =>
      planId === null ? t('billing.unknownPlan') : t(`billing.plan.${planId}`),
    /** Known providers have a name; a provider added later shows its id until it gets one. */
    providerName: (provider: string) =>
      isPriceProvider(provider) ? t(`billing.provider.${provider}`) : provider,
    dateLine: (line: PlanDateLine) =>
      line === null ? null : t(`billing.${line.kind}`, { date: formatDate(line.at, locale) }),
  };
}
