import { Button, Card, CardHeader, Stack, Text, WaterCups } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface WaterCardProps {
  drunkMl: number;
  goalMl: number;
  onAdd: (ml: number) => void;
  /** Undefined when there is nothing to remove today. */
  onRemoveLast: (() => void) | undefined;
}

export const GLASS_ML = 250;

/** Water for today: a row of cups that fill, one tap per glass, and Undo for the last one. */
export function WaterCard({ drunkMl, goalMl, onAdd, onRemoveLast }: WaterCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const isDone = drunkMl >= goalMl;
  const glassesLeft = Math.ceil((goalMl - drunkMl) / GLASS_ML);
  return (
    <Card testID="water-card">
      <Stack gap="md">
        <CardHeader
          icon="drink"
          tone="drink"
          label={t('eat.water.title')}
          stamp={t('eat.water.value', { value: format(drunkMl), goal: format(goalMl) })}
        />
        <WaterCups filled={Math.floor(drunkMl / GLASS_ML)} total={Math.ceil(goalMl / GLASS_ML)} />
        <Text
          variant="label"
          tone={isDone ? 'success' : 'tertiary'}
          accessibilityLabel={`${t('eat.water.a11y', { value: drunkMl, goal: goalMl })}. ${
            isDone ? t('eat.water.goalReached') : t('eat.water.toGo', { count: glassesLeft })
          }`}
          {...(isDone ? { accessibilityLiveRegion: 'polite' as const } : {})}
        >
          {isDone ? t('eat.water.goalReached') : t('eat.water.toGo', { count: glassesLeft })}
        </Text>
        <Stack direction="row" gap="sm">
          <Stack isEqual>
            <Button
              label={t('eat.water.addMl', { ml: GLASS_ML })}
              accessibilityLabel={t('eat.water.addGlass', { ml: GLASS_ML })}
              leadingIcon="add"
              variant="drink"
              onPress={() => onAdd(GLASS_ML)}
            />
          </Stack>
          <Stack isEqual>
            <Button
              label={t('common.undo')}
              accessibilityLabel={t('eat.water.removeLast')}
              variant="neutral"
              isDisabled={!onRemoveLast}
              onPress={() => onRemoveLast?.()}
            />
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
