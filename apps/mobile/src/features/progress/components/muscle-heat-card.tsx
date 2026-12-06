import type { HeatLevel, MuscleId } from '@fitness/core';
import { Card, HeatLegend, MUSCLE_SIDE, Segmented, Stack, Text, type BodySide } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

const SIDES: readonly BodySide[] = ['front', 'back'];

/** Muscles trained this week on the 3D body, with a worded legend (never colour alone). */
export function MuscleHeatCard({ heat }: { heat: Partial<Record<MuscleId, HeatLevel>> }) {
  const { t } = useTranslation();
  const [side, setSide] = useState<BodySide>('front');
  const trained = (onSide: BodySide) =>
    (Object.keys(heat) as MuscleId[])
      .filter((muscle) => MUSCLE_SIDE[muscle] === onSide && (heat[muscle] ?? 0) > 0)
      .map((muscle) => t(`library.muscles.${muscle}`));
  const list = trained(side);
  return (
    <Card>
      <Stack direction="row" justify="between" align="start" gap="md">
        <Stack grow gap="xxs">
          <Text variant="bodyStrong" accessibilityRole="header">
            {t('progress.muscles.title')}
          </Text>
          <Text variant="label" tone="tertiary">
            {t('muscleMap.today.heatHint')}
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
      <Body3D
        side={side}
        size="lg"
        scene={{ kind: 'heat', levels: heat }}
        accessibilityLabel={t('progress.muscles.a11y', {
          side: t(`progress.muscles.${side}`),
          list: list.length > 0 ? list.join(', ') : t('progress.muscles.none'),
        })}
      />
      <HeatLegend
        labels={[
          t('progress.muscles.heat.none'),
          t('progress.muscles.heat.light'),
          t('progress.muscles.heat.solid'),
          t('progress.muscles.heat.hard'),
          t('progress.muscles.heat.max'),
        ]}
      />
    </Card>
  );
}
