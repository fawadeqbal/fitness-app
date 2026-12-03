import { zodResolver } from '@hookform/resolvers/zod';
import {
  CATALOG_LIMITS,
  EQUIPMENT_IDS,
  EXERCISE_LEVEL_IDS,
  MUSCLE_IDS,
  SET_KINDS,
  slugify,
} from '@fitness/core';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { ChipGroup, FormRow, FormStack, SelectField, Switch, TextArea, TextField } from '@/ui';

import { exerciseFormSchema, type ExerciseForm as ExerciseFormValues } from '../schemas';

interface ExerciseFormProps {
  formId: string;
  initial: ExerciseFormValues;
  isNew: boolean;
  onSubmit: (values: ExerciseFormValues) => void;
}

/** Every limit a message may mention, so translations can say "under {{max}}". */
const MESSAGE_LIMITS = {
  max: CATALOG_LIMITS.nameMaxLength,
};

export function ExerciseForm({ formId, initial, isNew, onSubmit }: ExerciseFormProps) {
  const { t } = useTranslation();
  const { register, control, handleSubmit, formState, setValue, getFieldState } =
    useForm<ExerciseFormValues>({
      resolver: zodResolver(exerciseFormSchema),
      defaultValues: initial,
    });
  const errors = formState.errors;
  const message = (text: string | undefined, max: number = MESSAGE_LIMITS.max) =>
    text ? t(asMessageKey(text), { max }) : undefined;
  const nameField = register('nameEn');
  const muscleOptions = MUSCLE_IDS.map((m) => ({ value: m, label: t(`exercises.muscle.${m}`) }));

  return (
    <form id={formId} onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
      <FormStack>
        <FormRow>
          <TextField
            label={t('exercises.fields.nameEn')}
            error={message(errors.nameEn?.message)}
            {...nameField}
            onChange={(event) => {
              void nameField.onChange(event);
              // New moves get an id from their English name until someone edits the id.
              if (isNew && !getFieldState('id').isDirty)
                setValue('id', slugify(event.target.value));
            }}
          />
          <TextField
            label={t('exercises.fields.nameUr')}
            dir="rtl"
            lang="ur"
            error={message(errors.nameUr?.message)}
            {...register('nameUr')}
          />
        </FormRow>
        <TextField
          label={t('exercises.fields.id')}
          hint={t('exercises.fields.idHint')}
          readOnly={!isNew}
          error={message(errors.id?.message)}
          {...register('id')}
        />
        <TextArea
          label={t('exercises.fields.tipEn')}
          error={message(errors.tipEn?.message, CATALOG_LIMITS.tipMaxLength)}
          {...register('tipEn')}
        />
        <TextArea
          label={t('exercises.fields.tipUr')}
          dir="rtl"
          lang="ur"
          error={message(errors.tipUr?.message, CATALOG_LIMITS.tipMaxLength)}
          {...register('tipUr')}
        />
        <Controller
          control={control}
          name="primaryMuscles"
          render={({ field, fieldState }) => (
            <ChipGroup
              legend={t('exercises.fields.primary')}
              hint={t('exercises.fields.primaryHint', { max: CATALOG_LIMITS.primaryMusclesMax })}
              error={message(fieldState.error?.message, CATALOG_LIMITS.primaryMusclesMax)}
              options={muscleOptions}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="secondaryMuscles"
          render={({ field, fieldState }) => (
            <ChipGroup
              legend={t('exercises.fields.secondary')}
              error={message(fieldState.error?.message, CATALOG_LIMITS.secondaryMusclesMax)}
              options={muscleOptions}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <FormRow>
          <SelectField
            label={t('exercises.fields.equipment')}
            options={EQUIPMENT_IDS.map((e) => ({ value: e, label: t(`exercises.equipment.${e}`) }))}
            {...register('equipment')}
          />
          <SelectField
            label={t('exercises.fields.level')}
            options={EXERCISE_LEVEL_IDS.map((l) => ({
              value: l,
              label: t(`exercises.level.${l}`),
            }))}
            {...register('level')}
          />
          <SelectField
            label={t('exercises.fields.setKind')}
            options={SET_KINDS.map((k) => ({ value: k, label: t(`exercises.setKind.${k}`) }))}
            {...register('setKind')}
          />
        </FormRow>
        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <Switch
              label={t('exercises.fields.published')}
              hint={t('exercises.fields.publishedHint')}
              isOn={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FormStack>
    </form>
  );
}
