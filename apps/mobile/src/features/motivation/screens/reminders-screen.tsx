import { canEnable, shiftTime, type ReminderKind, type ReminderSetting } from '@fitness/core';
import { Card, IconButton, Screen, Skeleton, Stack, SwitchRow, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useReminderSettings,
  useRequestNotificationPermission,
  useSaveReminders,
} from '../hooks/use-reminders';

const STEP_MINUTES = 15;

/** Up to two daily nudges, each at a time the person picks. */
export function RemindersScreen() {
  const { t, i18n } = useTranslation();
  const settings = useReminderSettings();
  const save = useSaveReminders();
  const permission = useRequestNotificationPermission();
  const [isDenied, setDenied] = useState(false);

  const list = settings.data ?? [];
  const update = (kind: ReminderKind, change: (setting: ReminderSetting) => ReminderSetting) =>
    save.mutate(list.map((setting) => (setting.kind === kind ? change(setting) : setting)));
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
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('motivation.reminders.title')}
      </Text>
      <Text variant="body" tone="secondary">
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
          <Card key={setting.kind} variant="outlined">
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
                accessibilityLabel={t('motivation.reminders.earlier', { kind })}
                onPress={() => shift(-STEP_MINUTES)}
              />
              <Text variant="bodyStrong">{formatTime(setting)}</Text>
              <IconButton
                icon="add"
                accessibilityLabel={t('motivation.reminders.later', { kind })}
                onPress={() => shift(STEP_MINUTES)}
              />
            </Stack>
          </Card>
        );
      })}
      {isAtLimit ? (
        <Text variant="body" tone="secondary">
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
