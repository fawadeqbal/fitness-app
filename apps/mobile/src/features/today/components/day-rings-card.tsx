import { Card, Icon, ProgressRing, Stack, Text, type IconName, type RingTone } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface Ring {
  key: 'move' | 'eat' | 'drink';
  icon: IconName;
  value: number;
  goal: number;
  unit: string;
}

interface DayRingsCardProps {
  moveMin: number;
  eatKcal: number;
  drinkMl: number;
  goals: { moveMin: number; eatKcal: number; drinkMl: number };
}

const RINGS_DIAMETER = 120;
const RINGS_STROKE = 12;

/** Move, Eat, Drink. Each ring is paired with its icon and numbers (never colour alone). */
export function DayRingsCard({ moveMin, eatKcal, drinkMl, goals }: DayRingsCardProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const rings: Ring[] = [
    { key: 'move', icon: 'move', value: moveMin, goal: goals.moveMin, unit: t('today.units.min') },
    { key: 'eat', icon: 'eat', value: eatKcal, goal: goals.eatKcal, unit: t('today.units.kcal') },
    { key: 'drink', icon: 'drink', value: drinkMl, goal: goals.drinkMl, unit: t('today.units.ml') },
  ];
  return (
    <Card>
      <Text variant="title" accessibilityRole="header">
        {t('today.rings.title')}
      </Text>
      <Stack direction="row" gap="lg" align="center">
        <ProgressRing
          diameter={RINGS_DIAMETER}
          strokeWidth={RINGS_STROKE}
          rings={rings.map((ring) => ({
            progress: ring.value / ring.goal,
            tone: ring.key satisfies RingTone,
          }))}
          accessibilityLabel={t('today.rings.a11ySummary', {
            move: moveMin,
            moveGoal: goals.moveMin,
            eat: eatKcal,
            eatGoal: goals.eatKcal,
            drink: drinkMl,
            drinkGoal: goals.drinkMl,
          })}
        />
        <Stack gap="sm" grow>
          {rings.map((ring) => (
            <Stack key={ring.key} direction="row" gap="sm" align="center">
              <Icon name={ring.icon} tone={ring.key} size="md" />
              <Stack grow>
                <Text variant="caption" tone="secondary">
                  {t(`today.rings.${ring.key}`)}
                </Text>
                <Text variant="bodyStrong">
                  {t('today.rings.value', {
                    value: format(ring.value),
                    goal: format(ring.goal),
                    unit: ring.unit,
                  })}
                </Text>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
