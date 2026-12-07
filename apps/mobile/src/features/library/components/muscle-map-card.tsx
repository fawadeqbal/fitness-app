import {
  areaOfMuscle,
  isHeatEmpty,
  type BodyArea,
  type HeatLevel,
  type MuscleId,
} from '@fitness/core';
import { Card, HeatLegend, MUSCLE_SIDE, Segmented, Stack, Text, type BodySide } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

const SIDES: readonly BodySide[] = ['front', 'back'];

interface MuscleMapCardProps {
  heat: Partial<Record<MuscleId, HeatLevel>>;
  onSelect: (area: BodyArea) => void;
}

/**
 * The Train tab's hero: this week's muscles glowing on the 3D body, front or back. Tapping a muscle opens
 * its area. The area chips and the list below are the screen-reader path to the same choices.
 */
export function MuscleMapCard({ heat, onSelect }: MuscleMapCardProps) {
  const { t } = useTranslation();
  const [side, setSide] = useState<BodySide>('front');
  const isFirstRun = isHeatEmpty(heat);
  const worked = (Object.keys(heat) as MuscleId[])
    .filter((muscle) => MUSCLE_SIDE[muscle] === side && (heat[muscle] ?? 0) > 0)
    .map((muscle) => t(`library.muscles.${muscle}`));
  return (
    <Card>
      <Stack direction="row" justify="between" align="center" gap="md">
        <Stack grow>
          <Text variant="bodyStrong" accessibilityRole="header">
            {t(isFirstRun ? 'muscleMap.library.firstTitle' : 'muscleMap.library.weekTitle')}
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
      {/* The hint gets the card's full width rather than a sliver beside the switch. */}
      <Text variant="label" tone="tertiary">
        {t(isFirstRun ? 'muscleMap.library.firstHint' : 'muscleMap.library.hint')}
      </Text>
      <Body3D
        side={side}
        size="lg"
        scene={{ kind: 'heat', levels: heat }}
        onTap={(muscle) => onSelect(areaOfMuscle(muscle))}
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
