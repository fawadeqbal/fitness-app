import {
  STEP_BY_KIND,
  toDisplayWeight,
  WEIGHT_STEP,
  type LoggedSet,
  type PlannedExercise,
  type SetDraft,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { BodyMap, Card, MUSCLE_SIDE, SetChips, Stack, Stepper, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useSetChips } from '../hooks/use-set-chips';

interface SetPanelProps {
  item: PlannedExercise;
  setNumber: number;
  draft: SetDraft;
  /** Sets already logged for this exercise, oldest first. */
  logged: readonly LoggedSet[];
  onAdjustValue: (delta: number) => void;
  onAdjustWeight: (deltaKg: number) => void;
}

/**
 * The working view: the move and its muscles, this exercise's sets, and two big steppers.
 * Nothing else (heuristic 8).
 */
export function SetPanel({
  item,
  setNumber,
  draft,
  logged,
  onAdjustValue,
  onAdjustWeight,
}: SetPanelProps) {
  const { t, i18n } = useTranslation();
  const chips = useSetChips(item, setNumber, logged);
  const { primaryMuscles, secondaryMuscles } = item.exercise;
  const main = primaryMuscles[0];
  const side = main === undefined ? 'front' : MUSCLE_SIDE[main];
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
        <Stack direction="row" gap="md" align="center">
          <BodyMap
            side={side}
            size="xs"
            mode={{ kind: 'highlight', primary: primaryMuscles, secondary: secondaryMuscles }}
            accessibilityLabel={t('library.detail.bodyA11y', {
              primary: primaryMuscles.map((m) => t(`library.muscles.${m}`)).join(', '),
              secondary: secondaryMuscles.map((m) => t(`library.muscles.${m}`)).join(', '),
            })}
          />
          <Stack grow gap="xxs">
            <Text variant="labelStrong" tone="move">
              {t('player.setOf', { current: setNumber, total: item.sets })}
            </Text>
            <Text variant="headline" accessibilityRole="header">
              {item.exercise.name[locale]}
            </Text>
          </Stack>
        </Stack>
        <Text variant="label" tone="tertiary">
          {`${plannedLine} · ${item.exercise.tip[locale]}`}
        </Text>
      </Card>
      <SetChips sets={chips.sets} accessibilityLabel={chips.accessibilityLabel} />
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
