import {
  AREA_MUSCLES,
  areaOfMuscle,
  isHeatEmpty,
  type BodyArea,
  type HeatLevel,
  type MuscleId,
} from '@fitness/core';
import {
  BodyMap,
  Card,
  HeatLegend,
  MUSCLE_SIDE,
  Segmented,
  Stack,
  Text,
  type BodySide,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const SIDES: readonly BodySide[] = ['front', 'back'];

interface MuscleMapCardProps {
  heat: Partial<Record<MuscleId, HeatLevel>>;
  /** The open area, ringed on the map. */
  selected: BodyArea | undefined;
  onSelect: (area: BodyArea) => void;
}

/**
 * The Train tab's hero: this week's muscles on the body, front or back. Tapping a muscle opens
 * its area. The area chips and the list below are the screen-reader path to the same choices.
 */
export function MuscleMapCard({ heat, selected, onSelect }: MuscleMapCardProps) {
  const { t } = useTranslation();
  const [side, setSide] = useState<BodySide>('front');
  const isFirstRun = isHeatEmpty(heat);
  const worked = (Object.keys(heat) as MuscleId[])
    .filter((muscle) => MUSCLE_SIDE[muscle] === side && (heat[muscle] ?? 0) > 0)
    .map((muscle) => t(`library.muscles.${muscle}`));
  return (
    <Card>
      <Stack direction="row" justify="between" align="start" gap="md">
        <Stack grow gap="xxs">
          <Text variant="bodyStrong" accessibilityRole="header">
            {t(isFirstRun ? 'muscleMap.library.firstTitle' : 'muscleMap.library.weekTitle')}
          </Text>
          <Text variant="label" tone="tertiary">
            {t(isFirstRun ? 'muscleMap.library.firstHint' : 'muscleMap.library.hint')}
          </Text>
        </Stack>
        <Segmented
          label={t('library.side')}
          isCompact
          options={SIDES.map((value) => ({ value, label: t(`progress.muscles.${value}`) }))}
          value={side}
          onChange={setSide}
        />
      </Stack>
      <BodyMap
        side={side}
        size="md"
        mode={{
          kind: 'area',
          levels: heat,
          selected: selected && selected !== 'cardio' ? AREA_MUSCLES[selected] : [],
        }}
        onSelect={(muscle) => onSelect(areaOfMuscle(muscle))}
        accessibilityLabel={t('muscleMap.library.mapA11y', {
          side: t(`progress.muscles.${side}`),
          list: worked.length > 0 ? worked.join(', ') : t('muscleMap.library.noneWorked'),
        })}
      />
      {isFirstRun ? null : (
        <HeatLegend
          labels={[
            t('progress.muscles.heat.none'),
            t('progress.muscles.heat.light'),
            t('progress.muscles.heat.solid'),
            t('progress.muscles.heat.hard'),
            t('progress.muscles.heat.max'),
          ]}
        />
      )}
    </Card>
  );
}
