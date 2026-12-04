import { ADULT_AGE_YEARS } from '@fitness/core';
import { AsideLayout, ChipGroup, Slider, Stack, Text, TextField } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

import { nameSchema, SLIDER_RANGE, type Answers, type SexAnswer } from '../model/answers';

const SEXES: readonly SexAnswer[] = ['male', 'female', 'unspecified'];
type BodyKey = keyof typeof SLIDER_RANGE;

interface AboutStepProps {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}

/** Name, then age, height and weight on sliders beside a body that reshapes as they move. */
export function AboutStep({ answers, onChange }: AboutStepProps) {
  const { t } = useTranslation();
  const nameCheck = nameSchema.safeParse(answers.name);
  const nameError = nameCheck.success ? undefined : t('onboarding.about.nameError');
  const fields: { key: BodyKey; label: string; unit: string }[] = [
    { key: 'ageYears', label: t('onboarding.about.age'), unit: t('onboarding.about.years') },
    { key: 'heightCm', label: t('onboarding.about.height'), unit: t('onboarding.about.cm') },
    { key: 'weightKg', label: t('onboarding.about.weight'), unit: t('onboarding.about.kg') },
  ];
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
      <AsideLayout
        aside={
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
        }
      >
        {fields.map((field) => (
          <Slider
            key={field.key}
            label={field.label}
            value={answers[field.key]}
            unit={field.unit}
            min={SLIDER_RANGE[field.key].min}
            max={SLIDER_RANGE[field.key].max}
            onChange={(value) => onChange({ [field.key]: value })}
            testID={`slider-${field.key}`}
          />
        ))}
        <Stack gap="sm">
          <Text variant="label" tone="secondary">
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
      </AsideLayout>
      {answers.ageYears < ADULT_AGE_YEARS && answers.goal === 'loseFat' ? (
        <Text variant="label" tone="secondary" accessibilityRole="alert">
          {t('onboarding.about.under18')}
        </Text>
      ) : null}
    </Stack>
  );
}
