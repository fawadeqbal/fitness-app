import {
  canEnable,
  effectiveReminder,
  shiftTime,
  type ReminderSetting,
  type TimeOfDay,
} from '@fitness/core';
import {
  IconButton,
  ListGroup,
  Screen,
  SectionHeader,
  Skeleton,
  Stack,
  SwitchRow,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useReminderSettings,
  useRequestNotificationPermission,
  useUpdateReminder,
  useUsualTrainingTime,
} from '../hooks/use-reminders';

const STEP_MINUTES = 15;

/** Up to two daily nudges, each at a time the person picks. */
export function RemindersScreen() {
  const { t, i18n } = useTranslation();
  const settings = useReminderSettings();
  const update = useUpdateReminder();
  const permission = useRequestNotificationPermission();
  const [isDenied, setDenied] = useState(false);
  const router = useRouter();
  const usual = useUsualTrainingTime();

  const list = settings.data ?? [];
  const formatTime = ({ hour, minute }: TimeOfDay) =>
    new Date(2000, 0, 1, hour, minute).toLocaleTimeString(i18n.language, {
      hour: 'numeric',
      minute: '2-digit',
    });

  const toggle = async (setting: ReminderSetting, isOn: boolean) => {
    if (isOn) {
      const isGranted = await permission.mutateAsync();
      setDenied(!isGranted);
      if (!isGranted) return;
    }
    update(setting.kind, (current) => ({ ...current, isEnabled: isOn }));
  };
  const isAtLimit = list.some((setting) => !canEnable(list, setting.kind));

  return (
    <Screen
      title={t('motivation.reminders.title')}
      onBack={router.back}
      backLabel={t('common.back')}
    >
      <Text variant="callout" tone="tertiary">
        {t('motivation.reminders.intro')}
      </Text>
      {settings.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={3} /> : null}
      {list.map((saved) => {
        const setting = effectiveReminder(saved, usual);
        const kind = t(`motivation.reminders.kinds.${setting.kind}`);
        // Picking a time by hand stops following the habit, starting from the time shown.
        const shift = (delta: number) =>
          update(setting.kind, (current) => ({
            ...effectiveReminder(current, usual),
            ...shiftTime(setting.hour, setting.minute, delta),
            isHabitTimed: false,
          }));
        return (
          <Stack key={setting.kind} gap="xs">
            <SectionHeader title={kind} />
            <ListGroup>
              <SwitchRow
                variant="grouped"
                label={kind}
                description={formatTime(setting)}
                value={setting.isEnabled}
                isDisabled={!canEnable(list, setting.kind)}
                onChange={(isOn) => void toggle(setting, isOn)}
              />
              {setting.kind === 'workout' ? (
                <SwitchRow
                  variant="grouped"
                  label={t('retention.habit.label')}
                  description={
                    usual === null
                      ? t('retention.habit.learning')
                      : t('retention.habit.known', {
                          usual: formatTime(usual),
                          time: formatTime(setting),
                        })
                  }
                  value={saved.isHabitTimed}
                  onChange={(isOn) =>
                    update(setting.kind, (current) => ({ ...current, isHabitTimed: isOn }))
                  }
                />
              ) : null}
              <Stack direction="row" gap="sm" align="center" padding="sm">
                <Stack grow padding="xs">
                  <Text variant="bodyMedium">{t('motivation.reminders.timeLabel')}</Text>
                </Stack>
                <IconButton
                  icon="remove"
                  size="sm"
                  accessibilityLabel={t('motivation.reminders.earlier', { kind })}
                  onPress={() => shift(-STEP_MINUTES)}
                />
                <Text variant="numericS">{formatTime(setting)}</Text>
                <IconButton
                  icon="add"
                  size="sm"
                  accessibilityLabel={t('motivation.reminders.later', { kind })}
                  onPress={() => shift(STEP_MINUTES)}
                />
              </Stack>
            </ListGroup>
          </Stack>
        );
      })}
      {isAtLimit ? (
        <Text variant="label" tone="tertiary">
          {t('motivation.reminders.limit')}
        </Text>
      ) : null}
      {isDenied ? (
        <Text variant="body" tone="danger" accessibilityRole="alert">
          {t('motivation.reminders.denied')}
        </Text>
      ) : null}
    </Screen>
  );
}
