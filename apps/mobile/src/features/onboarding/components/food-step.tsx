import { DIETS } from '@fitness/core';
import { ChipGroup, Stack, SwitchRow, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import type { Answers } from '../model/answers';

interface FoodStepProps {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}

export function FoodStep({ answers, onChange }: FoodStepProps) {
  const { t } = useTranslation();
  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Text variant="bodyStrong">{t('onboarding.food.diet')}</Text>
        <ChipGroup
          label={t('onboarding.food.diet')}
          options={DIETS.map((diet) => ({
            value: diet,
            label: t(`onboarding.food.diets.${diet}`),
          }))}
          value={answers.diet}
          onChange={(diet) => onChange({ diet: diet ?? 'none' })}
        />
      </Stack>
      <SwitchRow
        label={t('onboarding.food.fasting')}
        description={t('onboarding.food.fastingBody')}
        value={answers.isFasting}
        onChange={(isFasting) => onChange({ isFasting })}
        icon="night"
        iconTone="xp"
        variant="card"
      />
    </Stack>
  );
}
