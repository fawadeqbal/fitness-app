import { ACTIVITY_LEVELS, latestWeightKg, WEIGHT_GOALS } from '@fitness/core';
import { Button, ChipGroup, Screen, Skeleton, Stack, Text, TextField } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useWeights } from '@/features/progress';
import { useRepositories } from '@/providers/repositories';

import { GoalPreview } from '../components/goal-preview';
import { useGoalsForm, type GoalsFormInput } from '../hooks/use-goals-form';
import { useNutritionGoals, useSaveGoals } from '../hooks/use-nutrition';

/** Wait for saved settings so the form starts from them. */
export function GoalsScreen() {
  const { t } = useTranslation();
  const goals = useNutritionGoals();
  const weights = useWeights();
  if (goals.isPending || weights.isPending) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={6} />
      </Screen>
    );
  }
  return (
    <GoalsForm
      settings={goals.data?.settings ?? null}
      latestKg={latestWeightKg(weights.data ?? [])}
    />
  );
}

type NumberField = 'ageYears' | 'heightCm' | 'weightKg';
const NUMBER_FIELDS: readonly { name: NumberField; label: 'age' | 'height' | 'weight' }[] = [
  { name: 'ageYears', label: 'age' },
  { name: 'heightCm', label: 'height' },
  { name: 'weightKg', label: 'weight' },
];

function GoalsForm({
  settings,
  latestKg,
}: {
  settings: Parameters<typeof useGoalsForm>[0];
  latestKg: number | null;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const { userId } = useRepositories();
  const saveGoals = useSaveGoals();
  const { form, preview } = useGoalsForm(settings, latestKg);

  const save = form.handleSubmit((profile) => {
    if (!preview) return;
    saveGoals.mutate(
      {
        id: userId,
        goals: {
          kcal: preview.kcal,
          proteinG: preview.proteinG,
          carbsG: preview.carbsG,
          fatG: preview.fatG,
          waterMl: preview.waterMl,
        },
        profile: {
          sex: profile.sex,
          ageYears: profile.ageYears,
          heightCm: Math.round(profile.heightCm),
          activity: profile.activity,
          goal: profile.goal,
        },
      },
      { onSuccess: () => router.back() },
    );
  });

  return (
    <Screen
      footer={
        <Button
          label={t('eat.goals.save')}
          size="lg"
          isDisabled={!preview}
          isLoading={saveGoals.isPending}
          onPress={() => void save()}
        />
      }
    >
      <Text variant="headline" accessibilityRole="header">
        {t('eat.goals.title')}
      </Text>
      <Text variant="body" tone="secondary">
        {t('eat.goals.intro')}
      </Text>
      <Controller
        control={form.control}
        name="sex"
        render={({ field }) => (
          <Stack gap="xs">
            <Text variant="label">{t('eat.goals.sex')}</Text>
            <ChipGroup
              label={t('eat.goals.sex')}
              options={(['female', 'male'] as const).map((value) => ({
                value,
                label: t(`eat.goals.${value}`),
              }))}
              value={field.value}
              onChange={(value) => value && field.onChange(value)}
            />
          </Stack>
        )}
      />
      {NUMBER_FIELDS.map(({ name, label }) => (
        <Controller
          key={name}
          control={form.control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField
              label={t(`eat.goals.${label}`)}
              value={String(field.value ?? '')}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              keyboardType="decimal-pad"
              error={fieldState.error ? t('eat.goals.invalid') : undefined}
            />
          )}
        />
      ))}
      <ChoiceField name="activity" options={ACTIVITY_LEVELS} control={form.control} />
      <ChoiceField name="goal" options={WEIGHT_GOALS} control={form.control} />
      {preview ? <GoalPreview goals={preview} /> : null}
      <Text variant="caption" tone="secondary">
        {t('eat.goals.disclaimer')}
      </Text>
    </Screen>
  );
}

function ChoiceField<N extends 'activity' | 'goal'>({
  name,
  options,
  control,
}: {
  name: N;
  options: readonly NonNullable<GoalsFormInput[N]>[];
  control: ReturnType<typeof useGoalsForm>['form']['control'];
}) {
  const { t } = useTranslation();
  const optionKey = name === 'activity' ? 'activityLevels' : 'goalOptions';
  const label = name === 'activity' ? t('eat.goals.activity') : t('eat.goals.goal');
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Stack gap="xs">
          <Text variant="label">{label}</Text>
          <ChipGroup
            label={label}
            options={options.map((value) => ({
              value,
              label: t(`eat.goals.${optionKey}.${value}` as 'eat.goals.goalOptions.lose'),
            }))}
            value={field.value}
            onChange={(value) => value && field.onChange(value)}
          />
        </Stack>
      )}
    />
  );
}
