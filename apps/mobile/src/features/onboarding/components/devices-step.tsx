import { Button, Card, IconBadge, Pill, Stack, Text } from '@fitness/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { Answers } from '../model/answers';
import {
  DIRECT_SOURCES,
  HEALTH_HUB,
  HUB_APPS,
  toggleSource,
  type HealthSource,
} from '../model/health-sources';

interface DeviceRowProps {
  source: HealthSource;
  isChosen: boolean;
  onToggle: () => void;
  children?: ReactNode;
}

function DeviceRow({ source, isChosen, onToggle, children }: DeviceRowProps) {
  const { t } = useTranslation();
  return (
    <Card variant="outlined" padding="md">
      <Stack direction="row" gap="md" align="center">
        <IconBadge icon={source.icon} tone="neutral" isFilled />
        <Stack grow gap="xxs">
          <Text variant="bodyStrong">{source.name}</Text>
          <Text variant="label" tone="tertiary">
            {t(`onboarding.devices.notes.${source.id}`)}
          </Text>
        </Stack>
        <Button
          label={t(isChosen ? 'onboarding.devices.added' : 'onboarding.devices.connect')}
          accessibilityLabel={t(
            isChosen ? 'onboarding.devices.removeA11y' : 'onboarding.devices.connectA11y',
            { name: source.name },
          )}
          variant={isChosen ? 'successTonal' : 'brandTonal'}
          size="sm"
          {...(isChosen ? { leadingIcon: 'check' as const } : {})}
          onPress={onToggle}
        />
      </Stack>
      {children}
    </Card>
  );
}

/**
 * Android first: Health Connect as the hub, then the services that connect directly. Choosing
 * one here only records the wish; the app asks the system for permission when it first reads.
 */
export function DevicesStep({
  answers,
  onChange,
}: {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
}) {
  const { t } = useTranslation();
  const row = (source: HealthSource, children?: ReactNode) => (
    <DeviceRow
      key={source.id}
      source={source}
      isChosen={answers.healthSources.includes(source.id)}
      onToggle={() => onChange({ healthSources: toggleSource(answers.healthSources, source.id) })}
    >
      {children}
    </DeviceRow>
  );
  return (
    <Stack gap="sm">
      {row(
        HEALTH_HUB,
        <Stack gap="sm">
          <Stack direction="row" gap="sm" align="center" wrap>
            <Pill tone="success">{t('onboarding.devices.recommended')}</Pill>
            <Text variant="label" tone="secondary">
              {t('onboarding.devices.hubApps')}
            </Text>
          </Stack>
          <Stack direction="row" gap="xs" wrap>
            {HUB_APPS.map((app) => (
              <Pill key={app}>{app}</Pill>
            ))}
          </Stack>
        </Stack>,
      )}
      <Text variant="labelStrong" tone="secondary" accessibilityRole="header">
        {t('onboarding.devices.direct')}
      </Text>
      {DIRECT_SOURCES.map((source) => row(source))}
      <Text variant="label" tone="tertiary">
        {t('onboarding.devices.privacy')}
      </Text>
    </Stack>
  );
}
