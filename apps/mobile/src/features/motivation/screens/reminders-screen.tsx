import { canEnable, shiftTime, type ReminderSetting } from '@fitness/core';
import { Card, IconButton, Screen, Skeleton, Stack, SwitchRow, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useReminderSettings,
  useRequestNotificationPermission,
  useUpdateReminder,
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

  const list = settings.data ?? [];
  const formatTime = ({ hour, minute }: ReminderSetting) =>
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
      {list.map((setting) => {
        const kind = t(`motivation.reminders.kinds.${setting.kind}`);
        const shift = (delta: number) =>
          update(setting.kind, (current) => ({
            ...current,
            ...shiftTime(current.hour, current.minute, delta),
          }));
        return (
          <Card key={setting.kind}>
            <SwitchRow
              label={kind}
              description={formatTime(setting)}
              value={setting.isEnabled}
              isDisabled={!canEnable(list, setting.kind)}
              onChange={(isOn) => void toggle(setting, isOn)}
            />
            <Stack direction="row" gap="sm" align="center" justify="end">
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
          </Card>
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
