import { hasGymKitFor, swapsFor, type LibraryExercise } from '@fitness/core';
import { Button, Card, Icon, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useGymKit } from '../hooks/use-gym-kit';
import { LibraryExerciseRow } from './library-exercise-row';

interface KitSwapCardProps {
  exercise: LibraryExercise;
  library: readonly LibraryExercise[];
}

/**
 * Shown only when the person's gym lacks the kit for this move: kind words, up to three swaps
 * for the same area that the gym can do, and a way to fix the kit list.
 */
export function KitSwapCard({ exercise, library }: KitSwapCardProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const gymKit = useGymKit();
  if (gymKit === null || hasGymKitFor(exercise, gymKit)) return null;
  const swaps = swapsFor(exercise, library, gymKit);
  return (
    <Card variant="outlined" testID="kit-swap">
      <Stack direction="row" gap="sm" align="start">
        <Icon name="warning" size="md" tone="warning" />
        <Stack grow gap="xxs">
          <Text variant="calloutStrong" accessibilityRole="header">
            {t('muscleMap.guide.notInGym')}
          </Text>
          {swaps.length > 0 ? (
            <Text variant="label" tone="secondary">
              {t('muscleMap.guide.notInGymBody')}
            </Text>
          ) : null}
        </Stack>
      </Stack>
      {swaps.map((swap) => (
        <LibraryExerciseRow key={swap.id} exercise={swap} />
      ))}
      <Button
        label={t('muscleMap.guide.editKit')}
        variant="ghost"
        size="sm"
        leadingIcon="gym"
        onPress={() => router.push('/gym-kit')}
      />
    </Card>
  );
}
