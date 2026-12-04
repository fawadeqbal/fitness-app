import {
  BODY_MOTION_IDS,
  CATALOG_LIMITS,
  EXERCISE_CATEGORIES,
  EXERCISE_PLACES,
  KIT_ITEMS,
  MOVEMENT_PATTERNS,
} from '@fitness/core';
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ChipGroup, FormRow, SelectField, TextArea, TextField } from '@/ui';

import type { ExerciseForm } from '../schemas';

interface ExerciseLibraryFieldsProps {
  control: Control<ExerciseForm>;
  register: UseFormRegister<ExerciseForm>;
  errors: FieldErrors<ExerciseForm>;
  /** Translates a schema message key with its limit. */
  message: (key: string | undefined, max?: number) => string | undefined;
}

/** How the library organises a move (type, movement, kit, places) and how to do it. */
export function ExerciseLibraryFields({
  control,
  register,
  errors,
  message,
}: ExerciseLibraryFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <FormRow>
        <SelectField
          label={t('exercises.fields.category')}
          options={EXERCISE_CATEGORIES.map((c) => ({
            value: c,
            label: t(`exercises.terms.category.${c}`),
          }))}
          {...register('category')}
        />
        <SelectField
          label={t('exercises.fields.pattern')}
          options={MOVEMENT_PATTERNS.map((p) => ({
            value: p,
            label: t(`exercises.terms.pattern.${p}`),
          }))}
          {...register('pattern')}
        />
      </FormRow>
      <Controller
        control={control}
        name="kit"
        render={({ field, fieldState }) => (
          <ChipGroup
            legend={t('exercises.fields.kit')}
            hint={t('exercises.fields.kitHint', { max: CATALOG_LIMITS.kitMax })}
            error={message(fieldState.error?.message, CATALOG_LIMITS.kitMax)}
            options={KIT_ITEMS.map((k) => ({ value: k, label: t(`exercises.terms.kit.${k}`) }))}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="places"
        render={({ field, fieldState }) => (
          <ChipGroup
            legend={t('exercises.fields.places')}
            error={message(fieldState.error?.message)}
            options={EXERCISE_PLACES.map((p) => ({
              value: p,
              label: t(`exercises.terms.place.${p}`),
            }))}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <TextArea
        label={t('exercises.fields.stepsEn')}
        hint={t('exercises.fields.stepsHint', { max: CATALOG_LIMITS.stepsMax })}
        error={message(errors.stepsEn?.message, CATALOG_LIMITS.stepsMax)}
        {...register('stepsEn')}
      />
      <TextArea
        label={t('exercises.fields.stepsUr')}
        dir="rtl"
        lang="ur"
        error={message(errors.stepsUr?.message, CATALOG_LIMITS.stepsMax)}
        {...register('stepsUr')}
      />
      <TextArea
        label={t('exercises.fields.mistakesEn')}
        hint={t('exercises.fields.mistakesHint', { max: CATALOG_LIMITS.mistakesMax })}
        error={message(errors.mistakesEn?.message, CATALOG_LIMITS.mistakesMax)}
        {...register('mistakesEn')}
      />
      <TextArea
        label={t('exercises.fields.mistakesUr')}
        dir="rtl"
        lang="ur"
        error={message(errors.mistakesUr?.message)}
        {...register('mistakesUr')}
      />
      <FormRow>
        <TextField
          label={t('exercises.fields.family')}
          hint={t('exercises.fields.familyHint')}
          error={message(errors.family?.message)}
          {...register('family')}
        />
        <SelectField
          label={t('exercises.fields.motionId')}
          hint={t('exercises.fields.motionIdHint')}
          options={[
            { value: '', label: '—' },
            ...BODY_MOTION_IDS.map((m) => ({ value: m, label: m })),
          ]}
          {...register('motionId')}
        />
      </FormRow>
    </>
  );
}
