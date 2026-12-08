import { areaOfMuscle, BODY_AREAS, type BodyArea, type MuscleId } from '@fitness/core';
import {
  Button,
  Card,
  ChipGroup,
  ErrorState,
  IconButton,
  Screen,
  ScreenHeader,
  Segmented,
  Skeleton,
  Stack,
  Text,
  type BodySide,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Body3D } from '@/features/body3d';

import { AreaSheet } from '../components/area-sheet';
import { useExercises } from '../hooks/use-exercises';

const SIDES: readonly BodySide[] = ['front', 'back'];

/**
 * Body tab: the 3D body, front or back. Tap a muscle to pick it, then Exercises opens its moves
 * (Strength or Stretch). The area chips are the screen-reader path to the same sheets.
 */
export function BodyScreen() {
  const { t } = useTranslation();
  const exercises = useExercises();
  const [side, setSide] = useState<BodySide>('front');
  const [muscle, setMuscle] = useState<MuscleId | null>(null);
  const [area, setArea] = useState<BodyArea | undefined>(undefined);
  const muscleName = muscle ? t(`library.muscles.${muscle}`) : null;
  return (
    <Screen
      header={
        <ScreenHeader
          title={t('look.body.title')}
          actions={
            <Segmented
              label={t('library.side')}
              isCompact
              options={SIDES.map((value) => ({ value, label: t(`progress.muscles.${value}`) }))}
              value={side}
              onChange={setSide}
            />
          }
        />
      }
    >
      <Text variant="label" tone="tertiary">
        {t('look.body.hint')}
      </Text>
      <Body3D
        side={side}
        size="lg"
        scene={{ kind: 'select', selected: muscle ? [muscle] : [] }}
        onTap={setMuscle}
        accessibilityLabel={muscleName ?? t('look.body.hint')}
      />
      {muscle && muscleName ? (
        <Card testID="body-picked">
          <Stack direction="row" align="center" gap="md">
            <Stack grow gap="xxs">
              <Text variant="title" accessibilityRole="header">
                {muscleName}
              </Text>
              <Text variant="label" tone="tertiary">
                {t(`gymLibrary.areas.${areaOfMuscle(muscle)}`)}
              </Text>
            </Stack>
            <IconButton
              icon="close"
              accessibilityLabel={t('look.body.closePanel')}
              onPress={() => setMuscle(null)}
            />
          </Stack>
          <Button
            label={t('look.body.exercises')}
            leadingIcon="train"
            testID="body-exercises"
            onPress={() => setArea(areaOfMuscle(muscle))}
          />
        </Card>
      ) : null}
      <ChipGroup
        label={t('muscleMap.library.areas')}
        options={BODY_AREAS.map((value) => ({ value, label: t(`gymLibrary.areas.${value}`) }))}
        value={area}
        onChange={(value) => setArea(value ?? undefined)}
        isScrollable
      />
      {exercises.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={2} /> : null}
      {exercises.isError ? (
        <ErrorState
          message={t('library.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void exercises.refetch()}
        />
      ) : null}
      {exercises.isSuccess ? (
        <AreaSheet area={area} exercises={exercises.data} onClose={() => setArea(undefined)} />
      ) : null}
    </Screen>
  );
}
