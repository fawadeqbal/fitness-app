import type { LibraryExercise } from '@fitness/core';
import { Pill, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useLibraryLabels } from '../hooks/use-library-labels';
import { CATEGORY_ART } from './library-art';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" gap="lg">
      <Text variant="callout" tone="tertiary">
        {label}
      </Text>
      <Stack grow>
        <Text variant="callout">{value}</Text>
      </Stack>
    </Stack>
  );
}

/** Type, movement, level and how sets count; then what you need and where. */
export function ExerciseFacts({ exercise }: { exercise: LibraryExercise }) {
  const { t } = useTranslation();
  const { kitLabel, levelLabel } = useLibraryLabels();
  return (
    <Stack gap="md">
      <Stack direction="row" gap="sm" wrap>
        <Pill tone="brand" icon={CATEGORY_ART[exercise.category].icon}>
          {t(`library.terms.category.${exercise.category}`)}
        </Pill>
        <Pill>{t(`library.terms.pattern.${exercise.pattern}`)}</Pill>
        <Pill>{levelLabel(exercise)}</Pill>
        <Pill icon={exercise.setKind === 'timed' ? 'timer' : 'repeat'}>
          {t(exercise.setKind === 'timed' ? 'library.detail.timed' : 'library.detail.reps')}
        </Pill>
      </Stack>
      <Stack gap="sm">
        <Fact label={t('library.detail.needs')} value={kitLabel(exercise)} />
        <Fact
          label={t('library.detail.where')}
          value={exercise.places.map((place) => t(`library.terms.place.${place}`)).join(', ')}
        />
      </Stack>
    </Stack>
  );
}
