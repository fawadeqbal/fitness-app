import { ADULT_AGE_YEARS } from '@fitness/core';
import { ChipGroup, Stack, Stepper, Text, TextField } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

import { clampBody, nameSchema, type Answers, type SexAnswer } from '../model/answers';

const SEXES: readonly SexAnswer[] = ['male', 'female', 'unspecified'];
type BodyKey = 'ageYears' | 'heightCm' | 'weightKg';

interface AboutStepProps {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}

/** Name, age, height, weight and (optionally) sex: big steppers, no typing numbers. */
export function AboutStep({ answers, onChange }: AboutStepProps) {
  const { t } = useTranslation();
  const nameCheck = nameSchema.safeParse(answers.name);
  const nameError = nameCheck.success ? undefined : t('onboarding.about.nameError');
  const fields: { key: BodyKey; label: string; unit: string }[] = [
    { key: 'ageYears', label: t('onboarding.about.age'), unit: t('onboarding.about.years') },
    { key: 'heightCm', label: t('onboarding.about.height'), unit: t('onboarding.about.cm') },
    { key: 'weightKg', label: t('onboarding.about.weight'), unit: t('onboarding.about.kg') },
  ];
  const nudge = (key: BodyKey, by: number) =>
    onChange({ [key]: clampBody(key, answers[key] + by) });
  return (
    <Stack gap="lg">
      <TextField
        label={t('onboarding.about.name')}
        placeholder={t('onboarding.about.namePlaceholder')}
        value={answers.name}
        onChangeText={(name) => onChange({ name })}
        error={nameError}
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
      />
      <Body3D
        side="front"
        size="md"
        scene={{
          kind: 'highlight',
          primary: [],
          secondary: [],
          shape: { heightCm: answers.heightCm, weightKg: answers.weightKg },
        }}
        accessibilityLabel={t('onboarding.about.bodyA11y', {
          height: answers.heightCm,
          weight: answers.weightKg,
        })}
      />
      {fields.map((field) => (
        <Stepper
          key={field.key}
          label={field.label}
          value={String(answers[field.key])}
          unit={field.unit}
          decreaseLabel={t('player.decrease', { label: field.label })}
          increaseLabel={t('player.increase', { label: field.label })}
          onDecrease={() => nudge(field.key, -1)}
          onIncrease={() => nudge(field.key, 1)}
        />
      ))}
      {answers.ageYears < ADULT_AGE_YEARS && answers.goal === 'loseFat' ? (
        <Text variant="label" tone="secondary" accessibilityRole="alert">
          {t('onboarding.about.under18')}
        </Text>
      ) : null}
      <Stack gap="sm">
        <Text variant="labelStrong" tone="secondary">
          {t('onboarding.about.sex')}
        </Text>
        <ChipGroup
          label={t('onboarding.about.sex')}
          options={SEXES.map((sex) => ({
            value: sex,
            label: t(`onboarding.about.sexOptions.${sex}`),
          }))}
          value={answers.sex}
          onChange={(sex) => onChange({ sex: sex ?? 'unspecified' })}
        />
      </Stack>
    </Stack>
  );
}
