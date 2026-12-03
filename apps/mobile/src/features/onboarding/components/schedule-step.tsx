import { SESSION_MINUTES, WEEKDAYS } from '@fitness/core';
import { ChipGroup, ChoiceTile, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { toggle, type Answers } from '../model/answers';

const MANY_DAYS = 5;

interface ScheduleStepProps {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}

export function ScheduleStep({ answers, onChange }: ScheduleStepProps) {
  const { t } = useTranslation();
  const count = answers.trainingDays.length;
  const summary =
    count === 0
      ? t('onboarding.schedule.daysNeeded')
      : count > MANY_DAYS
        ? t('onboarding.schedule.daysLots', { count })
        : t('onboarding.schedule.daysSummary', { count });
  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Text variant="bodyStrong">{t('onboarding.schedule.days')}</Text>
        <Stack direction="row" gap="xs">
          {WEEKDAYS.map((day) => {
            const isOn = answers.trainingDays.includes(day);
            return (
              <Stack key={day} grow>
                <ChoiceTile
                  title={t(`onboarding.schedule.weekdaysShort.d${day}`)}
                  icon={isOn ? 'train' : 'event'}
                  role="checkbox"
                  layout="compact"
                  isSelected={isOn}
                  onPress={() => onChange({ trainingDays: toggle(answers.trainingDays, day) })}
                  testID={`day-${day}`}
                />
              </Stack>
            );
          })}
        </Stack>
        <Text
          variant="label"
          tone={count === 0 ? 'danger' : 'tertiary'}
          {...(count === 0 ? { accessibilityRole: 'alert' as const } : {})}
        >
          {summary}
        </Text>
      </Stack>
      <Stack gap="sm">
        <Text variant="bodyStrong">{t('onboarding.schedule.minutes')}</Text>
        <ChipGroup
          label={t('onboarding.schedule.minutes')}
          options={SESSION_MINUTES.map((minutes) => ({
            value: String(minutes),
            label: t('onboarding.schedule.minutesOption', { minutes }),
          }))}
          value={String(answers.sessionMinutes)}
          onChange={(value) => value && onChange({ sessionMinutes: Number(value) })}
        />
      </Stack>
    </Stack>
  );
}
