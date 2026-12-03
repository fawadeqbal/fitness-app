import { Button, Card, IconButton, Stack, Text, WaterGlass } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface WaterCardProps {
  drunkMl: number;
  goalMl: number;
  onAdd: (ml: number) => void;
  /** Undefined when there is nothing to remove today. */
  onRemoveLast: (() => void) | undefined;
}

export const GLASS_ML = 250;
export const BOTTLE_ML = 500;

/** Water for today: a glass that fills, one tap per glass, and an easy way back. */
export function WaterCard({ drunkMl, goalMl, onAdd, onRemoveLast }: WaterCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const isDone = drunkMl >= goalMl;
  const glassesLeft = Math.ceil((goalMl - drunkMl) / GLASS_ML);
  return (
    <Card>
      <Stack direction="row" gap="lg" align="center">
        <WaterGlass progress={drunkMl / goalMl} />
        <Stack grow gap="xxs">
          <Text variant="label" tone="tertiary" accessibilityRole="header">
            {t('eat.water.title')}
          </Text>
          <Text
            variant="numericM"
            accessibilityLabel={t('eat.water.a11y', { value: drunkMl, goal: goalMl })}
          >
            {format(drunkMl)}
            <Text variant="bodyStrong" tone="tertiary">
              {t('eat.water.ofGoal', { goal: format(goalMl) })}
            </Text>
          </Text>
          <Text
            variant="label"
            tone={isDone ? 'success' : 'tertiary'}
            {...(isDone ? { accessibilityLiveRegion: 'polite' as const } : {})}
          >
            {isDone ? t('eat.water.goalReached') : t('eat.water.toGo', { count: glassesLeft })}
          </Text>
          <Stack direction="row" gap="sm" align="center" wrap>
            <Button
              label={t('eat.water.glass')}
              accessibilityLabel={t('eat.water.addGlass', { ml: GLASS_ML })}
              leadingIcon="add"
              variant="drink"
              onPress={() => onAdd(GLASS_ML)}
            />
            <Button
              label={t('eat.water.bottle')}
              accessibilityLabel={t('eat.water.addBottle', { ml: BOTTLE_ML })}
              leadingIcon="add"
              variant="neutral"
              onPress={() => onAdd(BOTTLE_ML)}
            />
            {onRemoveLast ? (
              <IconButton
                icon="remove"
                size="sm"
                tone="secondary"
                accessibilityLabel={t('eat.water.removeLast')}
                onPress={onRemoveLast}
              />
            ) : null}
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
