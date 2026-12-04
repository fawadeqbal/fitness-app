import type { MuscleId } from '@fitness/core';
import { Button, Card, Pill, Segmented, Stack, Text, type BodySide } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

import { markMuscle, type Answers } from '../model/answers';

type MarkAs = 'focus' | 'avoid';

interface LimitsStepProps {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}

/** Tap the body to pick focus muscles and anything sore or injured (the plan avoids loading it). */
export function LimitsStep({ answers, onChange }: LimitsStepProps) {
  const { t } = useTranslation();
  const [markAs, setMarkAs] = useState<MarkAs>('focus');
  const [side, setSide] = useState<BodySide>('front');
  const muscleName = (muscle: MuscleId) => t(`onboarding.muscles.${muscle}`);
  const hasMarks = answers.focusMuscles.length > 0 || answers.avoidMuscles.length > 0;
  return (
    <Stack gap="md">
      <Segmented
        label={t('onboarding.limits.markAs')}
        options={[
          { value: 'focus', label: t('onboarding.limits.focus') },
          { value: 'avoid', label: t('onboarding.limits.avoid') },
        ]}
        value={markAs}
        onChange={setMarkAs}
      />
      <Card>
        <Stack gap="sm" align="center">
          <Body3D
            side={side}
            scene={{ kind: 'select', selected: answers.focusMuscles, avoid: answers.avoidMuscles }}
            onTap={(muscle) => onChange(markMuscle(answers, muscle, markAs))}
            accessibilityLabel={t('onboarding.limits.bodyLabel')}
          />
          <Button
            label={`${t('onboarding.limits.turn')}: ${
              side === 'front' ? t('onboarding.limits.back') : t('onboarding.limits.front')
            }`}
            variant="neutral"
            size="sm"
            leadingIcon="repeat"
            onPress={() => setSide(side === 'front' ? 'back' : 'front')}
          />
        </Stack>
      </Card>
      <Stack direction="row" gap="sm" wrap>
        {answers.focusMuscles.map((muscle) => (
          <Pill key={`focus-${muscle}`} tone="brand" icon="goal">
            {t('onboarding.limits.focusTag', { muscle: muscleName(muscle) })}
          </Pill>
        ))}
        {answers.avoidMuscles.map((muscle) => (
          <Pill key={`avoid-${muscle}`} tone="warning" icon="warning">
            {t('onboarding.limits.avoidTag', { muscle: muscleName(muscle) })}
          </Pill>
        ))}
        {hasMarks ? null : (
          <Text variant="label" tone="tertiary">
            {t('onboarding.limits.empty')}
          </Text>
        )}
      </Stack>
      {answers.avoidMuscles.length > 0 ? (
        <Text variant="label" tone="secondary">
          {t('onboarding.limits.medical')}
        </Text>
      ) : null}
    </Stack>
  );
}
