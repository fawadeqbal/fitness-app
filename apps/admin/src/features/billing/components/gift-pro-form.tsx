import { zodResolver } from '@hookform/resolvers/zod';
import { PLAN_LIMITS } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { Button, FormRow, Muted, TextField, useToast } from '@/ui';

import { useGiftPro, useSetGiftEnded } from '../hooks/use-subscriptions';
import {
  EMPTY_GIFT_FORM,
  GIFT_DAYS,
  giftFormSchema,
  type GiftForm,
  type GiftFormInput,
} from '../schemas';
import styles from './billing.module.css';

/** Gives Pro for a number of days. Undo ends the new gift straight away. */
export function GiftProForm({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const titleId = useId();
  const toast = useToast();
  const give = useGiftPro();
  const setEnded = useSetGiftEnded();
  const { register, handleSubmit, formState, reset } = useForm<GiftFormInput, unknown, GiftForm>({
    resolver: zodResolver(giftFormSchema),
    defaultValues: EMPTY_GIFT_FORM,
  });
  const errors = formState.errors;
  const message = (text: string | undefined, max: number) =>
    text ? t(asMessageKey(text), { max: formatNumber(max, locale) }) : undefined;

  const onSubmit = (values: GiftForm) =>
    give.mutate(
      { userId, ...values },
      {
        onSuccess: (giftId) => {
          reset(EMPTY_GIFT_FORM);
          toast({
            message: t('personPlan.givenToast', { count: values.days }),
            onUndo: () => setEnded.mutate({ giftId, isEnded: true }),
          });
        },
      },
    );

  return (
    <form
      className={styles.group}
      aria-labelledby={titleId}
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      noValidate
    >
      <h4 id={titleId} className={styles.groupTitle}>
        {t('personPlan.giveTitle')}
      </h4>
      <Muted>{t('personPlan.giveNote')}</Muted>
      {give.error ? (
        <p role="alert" className={styles.error}>
          {t(asMessageKey(give.error.messageKey))}
        </p>
      ) : null}
      <FormRow>
        <TextField
          label={t('personPlan.days')}
          type="number"
          inputMode="numeric"
          min={GIFT_DAYS.min}
          max={GIFT_DAYS.max}
          error={message(errors.days?.message, GIFT_DAYS.max)}
          {...register('days')}
        />
        <TextField
          label={t('personPlan.reason')}
          error={message(errors.reason?.message, PLAN_LIMITS.giftReasonMaxLength)}
          {...register('reason')}
        />
      </FormRow>
      <Button type="submit" icon="premium" disabled={give.isPending}>
        {t('personPlan.give')}
      </Button>
    </form>
  );
}
