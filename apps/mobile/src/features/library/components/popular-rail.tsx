import { splitCommonLibrary, type LibraryExercise } from '@fitness/core';
import { PictureCard, Rail, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { pictureFor } from '@/lib/exercise-picture';

import { useGymKit } from '../hooks/use-gym-kit';
import { useLibraryLabels } from '../hooks/use-library-labels';

const MAX_POPULAR = 8;

interface PopularRailProps {
  exercises: readonly LibraryExercise[];
  title: string;
}

/** The moves almost everyone does that the person's gym allows, as big picture cards. */
export function PopularRail({ exercises, title }: PopularRailProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = useLibraryLabels();
  const gymKit = useGymKit();
  const popular = splitCommonLibrary(exercises, gymKit)
    .groups.flatMap((group) => group.rows)
    .filter((row) => row.isTop)
    .flatMap(({ exercise }) => {
      const picture = pictureFor(exercise);
      return picture ? [{ exercise, picture }] : [];
    })
    .slice(0, MAX_POPULAR);
  if (popular.length === 0) return null;
  return (
    <Stack gap="sm">
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      <Rail accessibilityLabel={title}>
        {popular.map(({ exercise, picture }) => {
          const [mainMuscle] = exercise.primaryMuscles;
          return (
            <PictureCard
              key={exercise.id}
              picture={picture}
              title={exercise.name[locale]}
              tags={[
                t(`library.terms.category.${exercise.category}`),
                ...(mainMuscle ? [t(`library.muscles.${mainMuscle}`)] : []),
              ]}
              testID={`popular-${exercise.id}`}
              onPress={() =>
                router.push({
                  pathname: '/exercise/[exerciseId]',
                  params: { exerciseId: exercise.id },
                })
              }
            />
          );
        })}
      </Rail>
    </Stack>
  );
}
