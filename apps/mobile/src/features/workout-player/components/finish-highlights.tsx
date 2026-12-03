import type { BestSet, MuscleId } from '@fitness/core';
import { BodyMap, Card, IconBadge, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

/** "Reps", "seconds" or "kg × reps", in the person's language. */
export function useDescribeRecord() {
  const { t, i18n } = useTranslation();
  return (record: BestSet) => {
    if (record.kind === 'timed') return t('progress.records.seconds', { value: record.value });
    if (record.weightKg === null) return t('progress.records.reps', { value: record.value });
    return t('progress.records.repsWeight', {
      weight: record.weightKg.toLocaleString(i18n.language),
      unit: t('units.kg'),
      value: record.value,
    });
  };
}

/** The best set beaten today. Only shown when there is a real record to celebrate. */
export function RecordCard({ record, name }: { record: BestSet; name: string }) {
  const { t } = useTranslation();
  const describe = useDescribeRecord();
  return (
    <Card padding="md" testID="finish-record">
      <Stack direction="row" gap="sm" align="center">
        <IconBadge icon="trophy" tone="xpSolid" size="lg" isFilled />
        <Stack gap="xxs" grow>
          <Text variant="labelStrong" tone="secondary">
            {t('share.record')}
          </Text>
          <Text variant="bodyStrong">
            {t('share.recordBody', { name, value: describe(record) })}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}

interface MusclesCardProps {
  primary: readonly MuscleId[];
  secondary: readonly MuscleId[];
}

/** Front and back figures with today's muscles lit up. */
export function MusclesCard({ primary, secondary }: MusclesCardProps) {
  const { t } = useTranslation();
  if (primary.length === 0) return null;
  const mode = { kind: 'highlight', primary, secondary } as const;
  const label = t('share.musclesA11y', {
    muscles: primary.map((muscle) => t(`library.muscles.${muscle}`)).join(', '),
  });
  return (
    <Card padding="md">
      <Stack gap="sm">
        <Stack gap="xxs">
          <Text variant="bodyLargeStrong" accessibilityRole="header">
            {t('share.muscles')}
          </Text>
          <Text variant="callout" tone="tertiary">
            {t('share.musclesBody')}
          </Text>
        </Stack>
        <Stack direction="row" gap="md" justify="center">
          <BodyMap side="front" size="sm" mode={mode} accessibilityLabel={label} />
          <BodyMap side="back" size="sm" mode={mode} accessibilityLabel={label} />
        </Stack>
      </Stack>
    </Card>
  );
}
