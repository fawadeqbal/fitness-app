import {
  motionFor,
  STEP_BY_KIND,
  toDisplayWeight,
  WEIGHT_STEP,
  type PlannedExercise,
  type SetDraft,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Card, Stack, Stepper, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

interface SetPanelProps {
  item: PlannedExercise;
  setNumber: number;
  draft: SetDraft;
  onAdjustValue: (delta: number) => void;
  onAdjustWeight: (deltaKg: number) => void;
}

/** The working view: what to do now, and two big steppers. Nothing else (heuristic 8). */
export function SetPanel({ item, setNumber, draft, onAdjustValue, onAdjustWeight }: SetPanelProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const valueLabel = item.kind === 'timed' ? t('player.seconds') : t('player.reps');
  const valueStep = STEP_BY_KIND[item.kind];
  const plannedLine =
    item.targetWeightKg === null
      ? t('player.plannedTarget', { sets: item.sets, target: item.target })
      : t('player.plannedTargetWeight', {
          sets: item.sets,
          target: item.target,
          weight: toDisplayWeight(item.targetWeightKg, 'kg'),
          unit: 'kg',
        });

  return (
    <Stack gap="lg">
      <Card padding="md">
        <Body3D
          side="front"
          size="md"
          scene={{
            kind: 'exercise',
            motionId: motionFor(item.exercise),
            primary: item.exercise.primaryMuscles,
            secondary: item.exercise.secondaryMuscles,
          }}
          accessibilityLabel={item.exercise.name[locale]}
        />
      </Card>
      <Stack gap="xs">
        <Text variant="labelStrong" tone="move">
          {t('player.setOf', { current: setNumber, total: item.sets })}
        </Text>
        <Text variant="headline" accessibilityRole="header">
          {item.exercise.name[locale]}
        </Text>
        <Text variant="label" tone="tertiary">
          {`${plannedLine} · ${item.exercise.tip[locale]}`}
        </Text>
      </Stack>
      <Stack direction="row" gap="md">
        <Stepper
          label={valueLabel}
          value={String(draft.value)}
          decreaseLabel={t('player.decrease', { label: valueLabel })}
          increaseLabel={t('player.increase', { label: valueLabel })}
          onDecrease={() => onAdjustValue(-valueStep)}
          onIncrease={() => onAdjustValue(valueStep)}
          isDecreaseDisabled={draft.value <= 0}
        />
        {draft.weightKg === null ? null : (
          <Stepper
            label={t('player.weight')}
            value={String(toDisplayWeight(draft.weightKg, 'kg'))}
            unit="kg"
            decreaseLabel={t('player.decrease', { label: t('player.weight') })}
            increaseLabel={t('player.increase', { label: t('player.weight') })}
            onDecrease={() => onAdjustWeight(-WEIGHT_STEP.kg)}
            onIncrease={() => onAdjustWeight(WEIGHT_STEP.kg)}
            isDecreaseDisabled={draft.weightKg <= 0}
          />
        )}
      </Stack>
    </Stack>
  );
}
