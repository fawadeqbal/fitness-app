import type { PlannedDay, TrainingSpot } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  Button,
  Card,
  ExerciseRow,
  IconBadge,
  Segmented,
  SectionHeader,
  Stack,
  Text,
} from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useDoseLabel } from '../hooks/use-dose-label';

const SPOTS: readonly TrainingSpot[] = ['home', 'gym'];

interface PlannedDayCardProps {
  day: PlannedDay;
  /** "Today", "Tomorrow" or "Monday 7 Dec". */
  label: string;
  onPlace: (day: string, spot: TrainingSpot) => void;
  /** Opens one move's guide: the 3D body, steps, mistakes and coach tip. */
  onTechnique: (exerciseId: string) => void;
  onPreview: (planId: string) => void;
}

/** One day ahead: home or gym, the moves (each opens how to do it), or rest. */
export function PlannedDayCard({
  day,
  label,
  onPlace,
  onTechnique,
  onPreview,
}: PlannedDayCardProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const dose = useDoseLabel();
  const { plan } = day;

  if (!plan) {
    const restKey = day.isMoved ? 'moved' : 'rest';
    return (
      <Card>
        <Stack direction="row" gap="lg" align="center">
          <IconBadge icon="event" tone="neutral" size="lg" />
          <Stack grow gap="xxs">
            <Text variant="title" accessibilityRole="header">
              {label}
            </Text>
            <Text variant="bodyStrong">{t(`planAhead.${restKey}Title`)}</Text>
            <Text variant="label" tone="tertiary">
              {t(`planAhead.${restKey}Body`)}
            </Text>
          </Stack>
        </Stack>
      </Card>
    );
  }

  return (
    <Card>
      <Stack gap="md">
        <Stack gap="xxs">
          <SectionHeader title={label} />
          <Text variant="label" tone="tertiary">
            {t('planAhead.meta', {
              name: plan.name[locale],
              minutes: plan.estimatedMinutes,
              count: plan.items.length,
            })}
          </Text>
        </Stack>
        <Segmented
          label={t('planAhead.placeLabel', { day: label })}
          options={SPOTS.map((value) => ({ value, label: t(`planAhead.places.${value}`) }))}
          value={day.spot}
          onChange={(spot) => onPlace(day.day, spot)}
        />
        {plan.items.map((item) => (
          <ExerciseRow
            key={item.exercise.id}
            title={item.exercise.name[locale]}
            subtitle={dose(item)}
            primary={item.exercise.primaryMuscles}
            secondary={item.exercise.secondaryMuscles}
            accessibilityHint={t('planAhead.techniqueHint')}
            onPress={() => onTechnique(item.exercise.id)}
          />
        ))}
        <Button
          label={t('planAhead.fullWorkout')}
          variant="ghost"
          leadingIcon="visibility"
          onPress={() => onPreview(plan.id)}
        />
      </Stack>
    </Card>
  );
}
