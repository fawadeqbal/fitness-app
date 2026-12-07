import {
  AREA_MUSCLES,
  areasWorkedBy,
  painFreeSwapsFor,
  type Exercise,
  type MapArea,
} from '@fitness/core';
import { BottomSheet, Button, Card, ChipGroup, ExerciseRow, Icon, Stack, Text } from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useExercises, useGymKit, useLibraryLabels } from '@/features/library';
import { useSaveTrainingProfile, useTrainingProfile } from '@/features/plan';

interface PainSheetProps {
  isOpen: boolean;
  onClose: () => void;
  exercise: Exercise;
  /** False on the last exercise: then the way out is ending the workout. */
  canSkip: boolean;
  onSwap: (exercise: Exercise) => void;
  onSkip: () => void;
  onEnd: () => void;
}

/**
 * "This hurts": stop, check the red flags, say where, then swap to a move that leaves that area
 * alone (never one that works it, even as a helper), skip the exercise, or end. Kind, no blame.
 */
export function PainSheet({
  isOpen,
  onClose,
  exercise,
  canSkip,
  onSwap,
  onSkip,
  onEnd,
}: PainSheetProps) {
  const { t } = useTranslation();
  const { locale, rowMeta } = useLibraryLabels();
  const library = useExercises().data ?? [];
  const gymKit = useGymKit();
  const profile = useTrainingProfile().data ?? null;
  const saveProfile = useSaveTrainingProfile();
  const [area, setArea] = useState<MapArea | undefined>(undefined);
  const current = library.find((item) => item.id === exercise.id);
  const sore = area ? AREA_MUSCLES[area] : [];
  const swaps = current && area ? painFreeSwapsFor(current, library, gymKit, sore) : [];
  const isRested = area !== undefined && sore.every((m) => profile?.avoidMuscles.includes(m));

  /** Every way out starts the next visit with no area picked. */
  const andReset = (action: () => void) => () => {
    setArea(undefined);
    action();
  };
  const restArea = () => {
    if (!profile) return;
    const avoidMuscles = [...new Set([...profile.avoidMuscles, ...sore])];
    saveProfile.mutate({ ...profile, avoidMuscles });
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('safety.hurts.title')}
      subtitle={t('safety.hurts.body')}
      closeLabel={t('common.close')}
      onClose={andReset(onClose)}
      testID="pain-sheet"
    >
      <Stack gap="md">
        <Card variant="outlined" padding="md">
          <Stack direction="row" gap="sm" align="center">
            <Icon name="warning" size="md" tone="danger" />
            <Stack grow>
              <Text variant="bodyStrong">{t('safety.hurts.redFlag')}</Text>
            </Stack>
          </Stack>
        </Card>
        <ChipGroup
          label={t('safety.hurts.where')}
          options={areasWorkedBy(exercise).map((value) => ({
            value,
            label: t(`gymLibrary.areas.${value}`),
          }))}
          value={area}
          onChange={setArea}
        />
        {area ? (
          <Stack gap="sm">
            <Text variant="labelStrong" tone="secondary">
              {t('safety.hurts.swapsTitle')}
            </Text>
            {swaps.length === 0 ? (
              <Text variant="body" tone="secondary">
                {t('safety.hurts.noSwaps')}
              </Text>
            ) : null}
            {swaps.map((swap) => (
              <ExerciseRow
                key={swap.id}
                title={swap.name[locale]}
                subtitle={rowMeta(swap, false)}
                primary={swap.primaryMuscles}
                secondary={swap.secondaryMuscles}
                onPress={andReset(() => onSwap(swap))}
              />
            ))}
            {profile && isRested ? (
              <Text variant="label" tone="tertiary" accessibilityRole="alert">
                {t('safety.hurts.rested')}
              </Text>
            ) : null}
            {profile && !isRested ? (
              <Button
                label={t('safety.hurts.rest')}
                variant="secondary"
                leadingIcon="healing"
                isLoading={saveProfile.isPending}
                onPress={restArea}
              />
            ) : null}
          </Stack>
        ) : null}
        {canSkip ? (
          <Button
            label={t('safety.hurts.skip')}
            variant="secondary"
            leadingIcon="forward"
            onPress={andReset(onSkip)}
          />
        ) : null}
        <Button
          label={t('safety.hurts.end')}
          variant="secondary"
          leadingIcon="close"
          onPress={andReset(onEnd)}
        />
      </Stack>
    </BottomSheet>
  );
}
