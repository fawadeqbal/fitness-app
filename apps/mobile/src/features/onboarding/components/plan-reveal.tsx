import {
  goalsForOnboarding,
  upcomingTrainingDates,
  weekdayOf,
  type TrainingProfile,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { Card, IconBadge, Stack, Text, type IconName } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useExercises } from '@/features/library';
import { generatePlanFor } from '@/features/plan';

import type { Answers } from '../model/answers';

const ML_PER_L = 1000;

interface PlanRevealProps {
  answers: Answers;
  /** The profile these answers will save as (computed by the screen). */
  profile: TrainingProfile;
  today: string;
}

/** What the plan will do and why, in plain words, before anything is saved. */
export function PlanReveal({ answers, profile, today }: PlanRevealProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const exercises = useExercises();
  const goals = goalsForOnboarding(profile, answers);
  const dayNames = profile.trainingDays
    .map((day) => t(`onboarding.schedule.weekdaysShort.d${day}`))
    .join(', ');
  const muscles = (list: readonly string[]) =>
    list.map((m) => t(`onboarding.muscles.${m as 'chest'}`)).join(', ');
  const kit = profile.equipment.filter((item) => item !== 'none');
  const [firstDate] = upcomingTrainingDates(profile, today, 1);
  const firstPlan =
    firstDate && exercises.data ? generatePlanFor(profile, exercises.data, firstDate) : null;

  const lines: { icon: IconName; text: string }[] = [
    {
      icon: 'calendar',
      text: t('onboarding.reveal.days', {
        count: profile.trainingDays.length,
        minutes: profile.sessionMinutes,
        days: dayNames,
      }),
    },
    {
      icon: 'train',
      text: t('onboarding.reveal.kit', {
        place:
          profile.place === 'home'
            ? t('onboarding.reveal.placeHome')
            : t('onboarding.reveal.placeGym'),
        kit:
          kit.length > 0
            ? kit.map((item) => t(`onboarding.experience.kit.${item}`)).join(', ')
            : t('onboarding.reveal.kitBodyweight'),
      }),
    },
    {
      icon: 'goal',
      text:
        profile.focusMuscles.length > 0
          ? t('onboarding.reveal.focus', { muscles: muscles(profile.focusMuscles) })
          : t('onboarding.reveal.balanced'),
    },
    {
      icon: profile.avoidMuscles.length > 0 ? 'healing' : 'shield',
      text:
        profile.avoidMuscles.length > 0
          ? t('onboarding.reveal.avoid', { muscles: muscles(profile.avoidMuscles) })
          : t('onboarding.reveal.warmups'),
    },
    {
      icon: 'eat',
      text: t(profile.diet === 'halal' ? 'onboarding.reveal.foodHalal' : 'onboarding.reveal.food', {
        kcal: goals.kcal.toLocaleString(i18n.language),
        protein: goals.proteinG,
      }),
    },
    {
      icon: 'drink',
      text: t('onboarding.reveal.water', { litres: goals.waterMl / ML_PER_L }),
    },
  ];
  if (firstPlan && firstDate) {
    lines.push({
      icon: 'play',
      text: t('onboarding.reveal.firstWorkout', {
        name: firstPlan.name[locale],
        day: t(`onboarding.schedule.weekdays.d${weekdayOf(firstDate)}`),
      }),
    });
  }

  return (
    <Stack gap="sm">
      {lines.map((line) => (
        <Card key={line.icon} padding="md">
          <Stack direction="row" gap="md" align="center">
            <IconBadge icon={line.icon} tone="brand" size="md" />
            <Stack grow>
              <Text variant="callout">{line.text}</Text>
            </Stack>
          </Stack>
        </Card>
      ))}
      <Card variant="brand" padding="md">
        <Text variant="callout" tone="onBrandSoft">
          {profile.experience === 'new'
            ? t('onboarding.reveal.whyNew')
            : t('onboarding.reveal.whyExperienced')}
        </Text>
      </Card>
    </Stack>
  );
}
