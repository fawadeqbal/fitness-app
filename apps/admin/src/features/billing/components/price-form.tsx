import { zodResolver } from '@hookform/resolvers/zod';
import { PLAN_LIMITS, PRO_PLANS } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { FormRow, FormStack, SelectField, Switch, TextField } from '@/ui';

import { usePlanText } from '../hooks/use-plan-text';
import {
  EMPTY_PRICE_FORM,
  PRICE_PROVIDERS,
  priceFormSchema,
  type PriceForm as PriceFormValues,
  type PriceFormInput,
} from '../schemas';

/** A price staff created in the provider's dashboard, copied here so the app can sell it. */
export function PriceForm({
  formId,
  onSubmit,
}: {
  formId: string;
  onSubmit: (values: PriceFormValues) => void;
}) {
  const { t, i18n } = useTranslation();
  const text = usePlanText();
  const { register, control, handleSubmit, formState } = useForm<
    PriceFormInput,
    unknown,
    PriceFormValues
  >({ resolver: zodResolver(priceFormSchema), defaultValues: EMPTY_PRICE_FORM });
  const errors = formState.errors;
  const message = (key: string | undefined) =>
    key
      ? t(asMessageKey(key), {
          max: formatNumber(PLAN_LIMITS.providerIdMaxLength, i18n.language as Locale),
        })
      : undefined;

  return (
    <form id={formId} onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
      <FormStack>
        <FormRow>
          <SelectField
            label={t('plans.priceFields.plan')}
            options={PRO_PLANS.map((planId) => ({ value: planId, label: text.planName(planId) }))}
            {...register('planId')}
          />
          <SelectField
            label={t('plans.priceFields.provider')}
            options={PRICE_PROVIDERS.map((id) => ({ value: id, label: text.providerName(id) }))}
            {...register('provider')}
          />
        </FormRow>
        <TextField
          label={t('plans.priceFields.priceId')}
          hint={t('plans.priceFields.priceIdHint')}
          dir="ltr"
          autoComplete="off"
          spellCheck={false}
          error={message(errors.providerPriceId?.message)}
          {...register('providerPriceId')}
        />
        <FormRow>
          <TextField
            label={t('plans.priceFields.amount')}
            hint={t('plans.priceFields.amountHint')}
            inputMode="decimal"
            dir="ltr"
            autoComplete="off"
            error={message(errors.amount?.message)}
            {...register('amount')}
          />
          <TextField
            label={t('plans.priceFields.currency')}
            hint={t('plans.priceFields.currencyHint')}
            dir="ltr"
            autoComplete="off"
            maxLength={3}
            error={message(errors.currency?.message)}
            {...register('currency')}
          />
        </FormRow>
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <Switch
              label={t('plans.priceFields.onSale')}
              hint={t('plans.priceFields.onSaleHint')}
              isOn={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FormStack>
    </form>
  );
}
