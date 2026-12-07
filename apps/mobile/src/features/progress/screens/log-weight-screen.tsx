import { latestWeightKg, PROFILE_LIMITS } from '@fitness/core';
import { Button, Card, Screen, Skeleton, Stack, Stepper, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { newId } from '@/lib/ids';

import { useSaveWeight, useWeights } from '../hooks/use-weights';

const STARTING_KG = 70;
const STEP_KG = 0.1;
const BIG_STEP_KG = 1;
const ONE_DECIMAL = { maximumFractionDigits: 1, minimumFractionDigits: 1 } as const;
const TENTHS = 10;
const round1 = (value: number) => Math.round(value * TENTHS) / TENTHS;

export function LogWeightScreen() {
  const { t } = useTranslation();
  const weights = useWeights();
  if (weights.isPending) {
    return (
      <Screen>
        <Skeleton accessibilityLabel={t('common.loading')} lines={3} />
      </Screen>
    );
  }
  return <LogWeightForm startKg={latestWeightKg(weights.data ?? []) ?? STARTING_KG} />;
}

/** Steppers instead of typing: 0.1 kg and 1 kg steps, starting from the last weigh-in. */
function LogWeightForm({ startKg }: { startKg: number }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const save = useSaveWeight();
  const [weightKg, setWeightKg] = useState(startKg);
  const change = (delta: number) =>
    setWeightKg((current) =>
      Math.min(
        PROFILE_LIMITS.weightKg.max,
        Math.max(PROFILE_LIMITS.weightKg.min, round1(current + delta)),
      ),
    );
  const value = weightKg.toLocaleString(i18n.language, ONE_DECIMAL);
  const unit = t('units.kg');
  return (
    <Screen
      title={t('progress.weight.logTitle')}
      onBack={router.back}
      backLabel={t('common.back')}
      footer={
        <Button
          label={t('progress.weight.save')}
          isLoading={save.isPending}
          onPress={() =>
            save.mutate(
              { id: newId(), measuredAt: now(), weightKg },
              { onSuccess: () => router.back() },
            )
          }
        />
      }
    >
      <Text variant="callout" tone="tertiary">
        {t('progress.weight.logBody')}
      </Text>
      <Card>
        <Stack gap="md">
          <Stepper
            label={t('progress.weight.title')}
            value={value}
            unit={unit}
            decreaseLabel={t('progress.weight.decrease')}
            increaseLabel={t('progress.weight.increase')}
            onDecrease={() => change(-STEP_KG)}
            onIncrease={() => change(STEP_KG)}
          />
          <Stack direction="row" gap="sm" justify="center">
            <Button
              label={`−${BIG_STEP_KG} ${unit}`}
              variant="secondary"
              accessibilityHint={t('progress.weight.decrease')}
              onPress={() => change(-BIG_STEP_KG)}
            />
            <Button
              label={`+${BIG_STEP_KG} ${unit}`}
              variant="secondary"
              accessibilityHint={t('progress.weight.increase')}
              onPress={() => change(BIG_STEP_KG)}
            />
          </Stack>
        </Stack>
      </Card>
    </Screen>
  );
}
