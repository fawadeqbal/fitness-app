import type { PlanView, ProPlanId } from '@fitness/core';
import { useTranslation } from 'react-i18next';

/** Dates, prices and plan names in the person's language ("PKR 3,999", "Rs 3,999"). */
export function usePlanText() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  return {
    date: (at: number) =>
      new Date(at).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
    money: (amount: number, currency: string) =>
      new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount),
    planName: (planId: ProPlanId | null) => t(`pro.plans.${planId ?? 'unknown'}`),
    status: (view: PlanView) => t(`pro.status.${view.kind}`),
  };
}
