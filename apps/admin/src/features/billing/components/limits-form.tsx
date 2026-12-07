import { zodResolver } from '@hookform/resolvers/zod';
import type { Locale } from '@fitness/i18n';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { Button, FormRow, FormStack, Panel, TextField } from '@/ui';

import {
  LIMIT_RANGES,
  limitsFormSchema,
  type LimitsForm as LimitsFormValues,
  type LimitsFormInput,
} from '../schemas';
import styles from './billing.module.css';

type LimitField = keyof typeof LIMIT_RANGES;

interface LimitsFormProps {
  initial: LimitsFormValues;
  isSaving: boolean;
  failure: string | null;
  footnote: string | null;
  onSubmit: (values: LimitsFormValues) => void;
}

/** What Free and Pro get: coach replies, how far back Free sees progress, the trial length. */
export function LimitsForm({ initial, isSaving, failure, footnote, onSubmit }: LimitsFormProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const { register, handleSubmit, formState } = useForm<LimitsFormInput, unknown, LimitsFormValues>(
    { resolver: zodResolver(limitsFormSchema), defaultValues: initial },
  );

  const field = (name: LimitField, label: string, hint?: string) => {
    const range = LIMIT_RANGES[name];
    const error = formState.errors[name]?.message;
    return (
      <TextField
        label={label}
        {...(hint ? { hint } : {})}
        type="number"
        inputMode="numeric"
        min={range.min}
        max={range.max}
        error={
          error
            ? t(asMessageKey(error), {
                min: formatNumber(range.min, locale),
                max: formatNumber(range.max, locale),
              })
            : undefined
        }
        {...register(name)}
      />
    );
  };

  return (
    <Panel title={t('plans.limitsTitle')}>
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
        <FormStack>
          <FormRow>
            {field('freeCoachRepliesPerDay', t('plans.fields.freeCoach'))}
            {field('proCoachRepliesPerDay', t('plans.fields.proCoach'))}
          </FormRow>
          <FormRow>
            {field(
              'freeHistoryDays',
              t('plans.fields.freeHistory'),
              t('plans.fields.freeHistoryHint'),
            )}
            {field('trialDays', t('plans.fields.trialDays'), t('plans.fields.trialDaysHint'))}
          </FormRow>
          {failure ? (
            <p role="alert" className={styles.error}>
              {failure}
            </p>
          ) : null}
          <div className={styles.actions}>
            <p className={styles.footnote}>{footnote}</p>
            <Button type="submit" variant="primary" icon="check" disabled={isSaving}>
              {t('common.save')}
            </Button>
          </div>
        </FormStack>
      </form>
    </Panel>
  );
}
