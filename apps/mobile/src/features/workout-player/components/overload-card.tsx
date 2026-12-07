import {
  toDisplayWeight,
  type OverloadSuggestion,
  type SetDraft,
  type SetKind,
} from '@fitness/core';
import { Button, Card, Icon, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

interface OverloadCardProps {
  suggestion: OverloadSuggestion;
  kind: SetKind;
  draft: SetDraft;
  onApply: (target: SetDraft) => void;
}

const isLoaded = (weightKg: number | null) => weightKg !== null && weightKg > 0;
const sameDraft = (a: SetDraft, b: SetDraft) => a.value === b.value && a.weightKg === b.weightKg;

/** Progressive overload: what last time was, what to try today, and one tap to use it. */
export function OverloadCard({ suggestion, kind, draft, onApply }: OverloadCardProps) {
  const { t } = useTranslation();
  const unit = t('units.kg');
  const { action, target, last } = suggestion;
  const weight = (kg: number | null) => toDisplayWeight(kg ?? 0, 'kg');
  const advice = {
    addWeight: t('strength.overload.addWeight', {
      weight: weight(target.weightKg),
      unit,
      value: target.value,
    }),
    deload: t('strength.overload.deload', {
      weight: weight(target.weightKg),
      unit,
      value: target.value,
    }),
    addReps: t('strength.overload.addReps', { value: target.value }),
    addTime: t('strength.overload.addTime', { value: target.value }),
    repeat:
      kind === 'timed'
        ? t('strength.overload.repeatTime', { value: target.value })
        : isLoaded(target.weightKg)
          ? t('strength.overload.repeatWeight', {
              weight: weight(target.weightKg),
              unit,
              value: target.value,
            })
          : t('strength.overload.repeatReps', { value: target.value }),
  }[action];
  const lastLine =
    kind === 'timed'
      ? t('strength.overload.lastTime', { sets: last.sets, value: last.value })
      : isLoaded(last.weightKg)
        ? t('strength.overload.lastWeight', {
            sets: last.sets,
            value: last.value,
            weight: weight(last.weightKg),
            unit,
          })
        : t('strength.overload.lastReps', { sets: last.sets, value: last.value });
  const isApplied = sameDraft(draft, target);

  return (
    <Card padding="md" variant="outlined">
      <Stack direction="row" gap="sm" align="center">
        <Icon name={action === 'deload' ? 'healing' : 'trendingUp'} tone="brand" />
        <Text variant="labelStrong">{t('strength.overload.title')}</Text>
      </Stack>
      <Text variant="callout">{advice}</Text>
      <Text variant="caption" tone="tertiary">
        {lastLine}
      </Text>
      {isApplied ? (
        <Stack direction="row" gap="xs" align="center">
          <Icon name="checkCircle" size="sm" tone="success" />
          <Text variant="label" tone="success">
            {t('strength.overload.applied')}
          </Text>
        </Stack>
      ) : (
        <Button
          label={t('strength.overload.use')}
          variant="brandTonal"
          leadingIcon="check"
          onPress={() => onApply(target)}
          testID="overload-use"
        />
      )}
    </Card>
  );
}
