import { swapsFor, type Exercise } from '@fitness/core';
import { BottomSheet, ExerciseRow, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useExercises, useGymKit, useLibraryLabels } from '@/features/library';

interface SwapSheetProps {
  isOpen: boolean;
  onClose: () => void;
  exercise: Exercise;
  onPick: (exercise: Exercise) => void;
}

/** Machine taken, it hurts, no kit: up to three moves for the same muscles that your gym can do. */
export function SwapSheet({ isOpen, onClose, exercise, onPick }: SwapSheetProps) {
  const { t } = useTranslation();
  const { locale, rowMeta } = useLibraryLabels();
  const library = useExercises().data ?? [];
  const gymKit = useGymKit();
  const current = library.find((item) => item.id === exercise.id);
  const swaps = current ? swapsFor(current, library, gymKit) : [];
  return (
    <BottomSheet
      isOpen={isOpen}
      title={t('muscleMap.player.swapTitle', { name: exercise.name[locale] })}
      subtitle={t('muscleMap.player.swapBody')}
      closeLabel={t('common.close')}
      onClose={onClose}
      testID="swap-sheet"
    >
      {swaps.length === 0 ? (
        <Text variant="body" tone="secondary">
          {t('muscleMap.player.swapNone')}
        </Text>
      ) : null}
      {swaps.map((swap) => (
        <ExerciseRow
          key={swap.id}
          title={swap.name[locale]}
          subtitle={rowMeta(swap, false)}
          primary={swap.primaryMuscles}
          secondary={swap.secondaryMuscles}
          onPress={() => onPick(swap)}
        />
      ))}
    </BottomSheet>
  );
}
