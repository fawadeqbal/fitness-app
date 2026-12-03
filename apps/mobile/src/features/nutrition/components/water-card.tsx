import { Button, Card, Icon, IconButton, ProgressBar, Stack, Text } from '@fitness/ui';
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

/** Water for today: one tap per glass, with an easy way back. */
export function WaterCard({ drunkMl, goalMl, onAdd, onRemoveLast }: WaterCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const isDone = drunkMl >= goalMl;
  return (
    <Card variant="drink">
      <Stack direction="row" gap="sm" align="center">
        <Icon name="drink" tone="drink" />
        <Stack grow>
          <Text variant="title" accessibilityRole="header">
            {t('eat.water.title')}
          </Text>
        </Stack>
        <Text variant="bodyStrong">
          {t('eat.water.value', { value: format(drunkMl), goal: format(goalMl) })}
        </Text>
      </Stack>
      <ProgressBar
        tone="drink"
        progress={drunkMl / goalMl}
        accessibilityLabel={t('eat.water.a11y', { value: drunkMl, goal: goalMl })}
      />
      {isDone ? (
        <Text variant="label" tone="success" accessibilityLiveRegion="polite">
          {t('eat.water.goalReached')}
        </Text>
      ) : null}
      <Stack direction="row" gap="sm" align="center" wrap>
        <Button
          label={t('eat.water.addGlass', { ml: GLASS_ML })}
          leadingIcon="add"
          variant="secondary"
          onPress={() => onAdd(GLASS_ML)}
        />
        <Button
          label={t('eat.water.addBottle', { ml: BOTTLE_ML })}
          variant="ghost"
          onPress={() => onAdd(BOTTLE_ML)}
        />
        {onRemoveLast ? (
          <IconButton
            icon="remove"
            accessibilityLabel={t('eat.water.removeLast')}
            onPress={onRemoveLast}
          />
        ) : null}
      </Stack>
    </Card>
  );
}
