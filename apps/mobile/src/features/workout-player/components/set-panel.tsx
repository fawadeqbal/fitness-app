import {
  motionFor,
  STEP_BY_KIND,
  toDisplayWeight,
  WEIGHT_STEP,
  type LoggedSet,
  type MuscleId,
  type PlannedExercise,
  type SetDraft,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Button, Card, SetChips, sideForMuscles, Stack, Stepper, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

import { useIsShortScreen } from '../hooks/use-is-short-screen';
import { useSetChips } from '../hooks/use-set-chips';

interface SetPanelProps {
  item: PlannedExercise;
  setNumber: number;
  draft: SetDraft;
  /** Sets already logged for this exercise, oldest first. */
  logged: readonly LoggedSet[];
  onAdjustValue: (delta: number) => void;
  onAdjustWeight: (deltaKg: number) => void;
  onSwap: () => void;
  /** Advice above the steppers, such as today's progressive-overload target. */
  hint?: ReactNode;
}

/**
 * The working view: the 3D body doing the move, a way into the full how-to guide, this
 * exercise's sets, and two big steppers. Nothing else (heuristic 8).
 */
export function SetPanel({
  item,
  setNumber,
  draft,
  logged,
  onAdjustValue,
  onAdjustWeight,
  onSwap,
  hint,
}: SetPanelProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const chips = useSetChips(item, setNumber, logged);
  const isShortScreen = useIsShortScreen();
  const names = (muscles: readonly MuscleId[]) =>
    muscles.map((muscle) => t(`library.muscles.${muscle}`)).join(', ');
  const { primaryMuscles, secondaryMuscles } = item.exercise;
  const side = sideForMuscles(primaryMuscles);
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
        {isShortScreen ? null : (
          <Body3D
            side={side}
            size="sm"
            scene={{
              kind: 'exercise',
              motionId: motionFor(item.exercise),
              primary: primaryMuscles,
              secondary: secondaryMuscles,
            }}
            accessibilityLabel={t('library.detail.bodyA11y', {
              primary: names(primaryMuscles),
              secondary: names(secondaryMuscles) || t('library.noMuscle'),
            })}
          />
        )}
        <Stack direction="row" gap="sm" align="center">
          <Text variant="labelStrong" tone="move">
            {t('player.setOf', { current: setNumber, total: item.sets })}
          </Text>
          <Stack grow />
          <Button
            label={t('muscleMap.player.swap')}
            variant="secondary"
            size="sm"
            leadingIcon="swap"
            onPress={onSwap}
          />
          <Button
            label={t('library.detail.steps')}
            variant="secondary"
            size="sm"
            leadingIcon="play"
            onPress={() =>
              router.push({
                pathname: '/exercise/[exerciseId]',
                params: { exerciseId: item.exercise.id },
              })
            }
          />
        </Stack>
        <Text variant="headline" accessibilityRole="header">
          {item.exercise.name[locale]}
        </Text>
        <Text variant="label" tone="tertiary">
          {`${plannedLine} · ${item.exercise.tip[locale]}`}
        </Text>
      </Card>
      <SetChips sets={chips.sets} accessibilityLabel={chips.accessibilityLabel} />
      {hint}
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
