import type { TipId } from '@fitness/core';
import { Card, CoachMark, Icon, Stack, Text } from '@fitness/ui';
import { Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';

/** One kind nudge from Max; tapping opens the coach when the coach is on. */
export function CoachTipCard({ tip, onPress }: { tip: TipId; onPress?: () => void }) {
  const { t } = useTranslation();
  const text = t(`todayExtras.tips.${tip}`);
  return (
    <Pressable
      {...(onPress ? { onPress } : {})}
      disabled={!onPress}
      accessible
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${t('todayExtras.tips.from')}: ${text}`}
    >
      <Card variant="brand">
        <Stack direction="row" gap="md" align="start">
          <CoachMark size="md" />
          <Stack grow gap="xxs">
            <Text variant="labelStrong" tone="onBrandSoft">
              {t('todayExtras.tips.from')}
            </Text>
            <Text variant="body">{text}</Text>
          </Stack>
          {onPress ? <Icon name="forward" size="md" tone="onBrandSoft" /> : null}
        </Stack>
      </Card>
    </Pressable>
  );
}
