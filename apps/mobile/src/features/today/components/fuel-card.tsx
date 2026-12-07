import { Card, Icon, ProgressBar, Stack, Text } from '@fitness/ui';
import { Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';

interface FuelCardProps {
  eatKcal: number;
  drinkMl: number;
  goals: { eatKcal: number; drinkMl: number };
  onOpen: () => void;
}

/** Eat and Drink as two labelled bars with their numbers; tapping opens the Eat tab. */
export function FuelCard({ eatKcal, drinkMl, goals, onOpen }: FuelCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const rows: {
    key: 'eat' | 'drink';
    tone: 'eat' | 'drink';
    value: number;
    goal: number;
    unit: string;
  }[] = [
    { key: 'eat', tone: 'eat', value: eatKcal, goal: goals.eatKcal, unit: t('today.units.kcal') },
    {
      key: 'drink',
      tone: 'drink',
      value: drinkMl,
      goal: goals.drinkMl,
      unit: t('today.units.ml'),
    },
  ];
  const spoken = rows
    .map(
      (row) =>
        `${t(`today.rings.${row.key}`)} ${t('today.rings.value', {
          value: format(row.value),
          goal: format(row.goal),
          unit: row.unit,
        })}`,
    )
    .join(', ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      onPress={onOpen}
      testID="fuel-card"
    >
      <Card>
        <Stack gap="md">
          {rows.map((row) => {
            const numbers = t('today.rings.value', {
              value: format(row.value),
              goal: format(row.goal),
              unit: row.unit,
            });
            return (
              <Stack key={row.key} gap="xs">
                <Stack direction="row" gap="xs" align="center">
                  <Icon name={row.key} tone={row.tone} size="sm" isFilled />
                  <Stack grow>
                    <Text variant="labelStrong" tone={row.tone}>
                      {t(`today.rings.${row.key}`)}
                    </Text>
                  </Stack>
                  <Text variant="label" tone="tertiary">
                    {numbers}
                  </Text>
                  <Icon name="forward" size="sm" tone="tertiary" />
                </Stack>
                <ProgressBar
                  progress={row.value / row.goal}
                  tone={row.tone}
                  thickness="md"
                  accessibilityLabel={`${t(`today.rings.${row.key}`)} ${numbers}`}
                />
              </Stack>
            );
          })}
        </Stack>
      </Card>
    </Pressable>
  );
}
