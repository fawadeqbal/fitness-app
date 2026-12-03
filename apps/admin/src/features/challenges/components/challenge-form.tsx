import { zodResolver } from '@hookform/resolvers/zod';
import { CATALOG_LIMITS, CHALLENGE_METRIC_IDS } from '@fitness/core';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { Locale } from '@fitness/i18n';

import { formatNumber } from '@/lib/format';
import { asMessageKey } from '@/lib/i18n';
import { FormRow, FormStack, SelectField, Switch, TextArea, TextField } from '@/ui';

import {
  challengeFormSchema,
  type ChallengeForm as ChallengeFormValues,
  type ChallengeFormInput,
} from '../schemas';

interface ChallengeFormProps {
  formId: string;
  initial: ChallengeFormInput;
  onSubmit: (values: ChallengeFormValues) => void;
}

export function ChallengeForm({ formId, initial, onSubmit }: ChallengeFormProps) {
  const { t, i18n } = useTranslation();
  const { register, control, handleSubmit, formState } = useForm<
    ChallengeFormInput,
    unknown,
    ChallengeFormValues
  >({
    resolver: zodResolver(challengeFormSchema),
    defaultValues: initial,
  });
  const errors = formState.errors;
  const message = (text: string | undefined, max: number) =>
    text ? t(asMessageKey(text), { max: formatNumber(max, i18n.language as Locale) }) : undefined;
  const titleMax = CATALOG_LIMITS.challengeTitleMaxLength;
  const descriptionMax = CATALOG_LIMITS.challengeDescriptionMaxLength;

  return (
    <form id={formId} onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
      <FormStack>
        <FormRow>
          <TextField
            label={t('challenges.fields.titleEn')}
            error={message(errors.titleEn?.message, titleMax)}
            {...register('titleEn')}
          />
          <TextField
            label={t('challenges.fields.titleUr')}
            dir="rtl"
            lang="ur"
            error={message(errors.titleUr?.message, titleMax)}
            {...register('titleUr')}
          />
        </FormRow>
        <TextArea
          label={t('challenges.fields.descriptionEn')}
          error={message(errors.descriptionEn?.message, descriptionMax)}
          {...register('descriptionEn')}
        />
        <TextArea
          label={t('challenges.fields.descriptionUr')}
          dir="rtl"
          lang="ur"
          error={message(errors.descriptionUr?.message, descriptionMax)}
          {...register('descriptionUr')}
        />
        <FormRow>
          <SelectField
            label={t('challenges.fields.metric')}
            options={CHALLENGE_METRIC_IDS.map((m) => ({
              value: m,
              label: t(`challenges.metric.${m}`),
            }))}
            {...register('metric')}
          />
          <TextField
            label={t('challenges.fields.target')}
            type="number"
            inputMode="numeric"
            min={1}
            max={CATALOG_LIMITS.challengeTargetMax}
            error={message(errors.target?.message, CATALOG_LIMITS.challengeTargetMax)}
            {...register('target')}
          />
        </FormRow>
        <FormRow>
          <TextField
            label={t('challenges.fields.startsOn')}
            type="date"
            error={message(errors.startsOn?.message, 0)}
            {...register('startsOn')}
          />
          <TextField
            label={t('challenges.fields.endsOn')}
            type="date"
            error={message(errors.endsOn?.message, 0)}
            {...register('endsOn')}
          />
        </FormRow>
        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <Switch
              label={t('challenges.fields.published')}
              hint={t('challenges.fields.publishedHint')}
              isOn={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FormStack>
    </form>
  );
}
