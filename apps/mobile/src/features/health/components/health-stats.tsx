import { splitMinutes, type HealthDay, type HealthMetric } from '@fitness/core';
import { Icon, Stack, Text, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const ICON: Readonly<Record<HealthMetric, IconName>> = {
  steps: 'walk',
  sleep: 'night',
  weight: 'scale',
};

interface HealthStatsProps {
  day: HealthDay;
  granted: readonly HealthMetric[];
}

/** One row per metric: icon, name and value, or why there is no value (never colour alone). */
export function HealthStats({ day, granted }: HealthStatsProps) {
  const { t, i18n } = useTranslation();
  const format = (value: number) => value.toLocaleString(i18n.language);
  const valueFor = (metric: HealthMetric): string | null => {
    if (metric === 'steps') return day.steps === null ? null : format(day.steps);
    if (metric === 'weight') {
      return day.weightKg === null ? null : t('health.kg', { value: format(day.weightKg) });
    }
    if (day.sleepMin === null) return null;
    const { hours, minutes } = splitMinutes(day.sleepMin);
    return t('health.sleepValue', { hours: format(hours), minutes: format(minutes) });
  };
  const rows: HealthMetric[] = ['steps', 'sleep', 'weight'];
  return (
    <Stack gap="sm">
      {rows.map((metric) => {
        const isShared = granted.includes(metric);
        const value = isShared ? valueFor(metric) : null;
        const shown = value ?? t(isShared ? 'health.noData' : 'health.notShared');
        return (
          <Stack
            key={metric}
            direction="row"
            gap="sm"
            align="center"
            accessible
            accessibilityLabel={t('health.rowA11y', {
              name: t(`health.metrics.${metric}`),
              value: shown,
            })}
            testID={`health-${metric}`}
          >
            <Icon name={ICON[metric]} tone={isShared ? 'brand' : 'tertiary'} size="md" />
            <Stack grow>
              <Text variant="caption" tone="tertiary">
                {t(`health.metrics.${metric}`)}
              </Text>
              <Text
                variant={value === null ? 'label' : 'numericS'}
                tone={value === null ? 'tertiary' : 'primary'}
              >
                {shown}
              </Text>
            </Stack>
          </Stack>
        );
      })}
    </Stack>
  );
}
