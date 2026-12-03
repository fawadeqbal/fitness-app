import type { HeatLevel, MuscleId } from '@fitness/core';
import { BodyMap, Card, HeatLegend, MUSCLE_SIDE, Stack, Text, type BodySide } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const SIDES: readonly BodySide[] = ['front', 'back'];

/** Muscles trained this week, front and back, with a worded legend (never colour alone). */
export function MuscleHeatCard({ heat }: { heat: Partial<Record<MuscleId, HeatLevel>> }) {
  const { t } = useTranslation();
  const trained = (side: BodySide) =>
    (Object.keys(heat) as MuscleId[])
      .filter((muscle) => MUSCLE_SIDE[muscle] === side && (heat[muscle] ?? 0) > 0)
      .map((muscle) => t(`library.muscles.${muscle}`));
  return (
    <Card>
      <Text variant="bodyStrong" accessibilityRole="header">
        {t('progress.muscles.title')}
      </Text>
      <Stack direction="row" justify="center" gap="lg">
        {SIDES.map((side) => {
          const list = trained(side);
          return (
            <Stack key={side} gap="xs" align="center">
              <BodyMap
                side={side}
                size="sm"
                mode={{ kind: 'heat', levels: heat }}
                accessibilityLabel={t('progress.muscles.a11y', {
                  side: t(`progress.muscles.${side}`),
                  list: list.length > 0 ? list.join(', ') : t('progress.muscles.none'),
                })}
              />
              <Text variant="caption" tone="tertiary">
                {t(`progress.muscles.${side}`)}
              </Text>
            </Stack>
          );
        })}
      </Stack>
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
