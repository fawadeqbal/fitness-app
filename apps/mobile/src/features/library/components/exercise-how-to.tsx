import { compareLevel, type LibraryExercise } from '@fitness/core';
import {
  Card,
  CoachMark,
  Icon,
  ListRow,
  NumberBadge,
  SectionHeader,
  Stack,
  Text,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useLibraryLabels } from '../hooks/use-library-labels';

const LEVEL_WORD = { '-1': 'easier', '0': 'sameLevel', '1': 'harder' } as const;

/** Numbered steps, common mistakes with their fix, the coach tip and other versions of the move. */
export function ExerciseHowTo({
  exercise,
  variations,
}: {
  exercise: LibraryExercise;
  variations: readonly LibraryExercise[];
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale, kitLabel } = useLibraryLabels();
  return (
    <>
      {exercise.steps.length > 0 ? (
        <Stack gap="md">
          <SectionHeader title={t('library.detail.steps')} />
          <Card>
            {exercise.steps.map((step, index) => (
              <Stack key={step.en} direction="row" gap="md" align="center">
                <NumberBadge value={index + 1} />
                <Stack grow>
                  <Text variant="callout">{step[locale]}</Text>
                </Stack>
              </Stack>
            ))}
          </Card>
        </Stack>
      ) : null}
      {exercise.mistakes.length > 0 ? (
        <Stack gap="sm">
          <SectionHeader title={t('library.detail.mistakes')} />
          {exercise.mistakes.map((mistake) => (
            <Card key={mistake.title.en}>
              <Stack direction="row" gap="sm" align="center">
                <Icon name="error" size="md" tone="warning" />
                <Text variant="bodyStrong">{mistake.title[locale]}</Text>
              </Stack>
              <Text variant="callout" tone="secondary">
                {t('library.detail.fix', { text: mistake.fix[locale] })}
              </Text>
            </Card>
          ))}
        </Stack>
      ) : null}
      <Card variant="brand">
        <Stack direction="row" gap="md">
          <CoachMark size="md" />
          <Stack gap="xxs" grow>
            <Text variant="labelStrong" tone="onBrandSoft">
              {t('library.detail.tip')}
            </Text>
            <Text variant="callout">{exercise.tip[locale]}</Text>
          </Stack>
        </Stack>
      </Card>
      {variations.length > 0 ? (
        <Stack gap="sm">
          <SectionHeader title={t('library.detail.variations')} />
          {variations.map((other) => (
            <ListRow
              key={other.id}
              title={other.name[locale]}
              subtitle={`${t(`library.detail.${LEVEL_WORD[compareLevel(exercise, other)]}`)} · ${kitLabel(other)}`}
              onPress={() =>
                router.push({
                  pathname: '/exercise/[exerciseId]',
                  params: { exerciseId: other.id },
                })
              }
            />
          ))}
        </Stack>
      ) : null}
    </>
  );
}
