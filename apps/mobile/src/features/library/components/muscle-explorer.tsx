import type { MuscleId } from '@fitness/core';
import {
  BodyMap,
  Card,
  ChipGroup,
  MUSCLE_SIDE,
  Segmented,
  Stack,
  Text,
  type BodySide,
} from '@fitness/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const MUSCLES: readonly MuscleId[] = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'lats',
  'traps',
  'lowerBack',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
];

interface MuscleExplorerProps {
  selected: MuscleId | undefined;
  onSelect: (muscle: MuscleId | undefined) => void;
}

/**
 * Tap a muscle on the body to filter the library. The chip list below is the same choice for
 * screen readers and anyone who prefers a list.
 */
export function MuscleExplorer({ selected, onSelect }: MuscleExplorerProps) {
  const { t } = useTranslation();
  const [chosenSide, setSide] = useState<BodySide>('front');
  // Picking a muscle from the list turns the body to the side that shows it.
  const side = selected ? MUSCLE_SIDE[selected] : chosenSide;
  const muscleName = (muscle: MuscleId) => t(`library.muscles.${muscle}`);
  return (
    <Card>
      <Text variant="label" tone="tertiary" accessibilityRole="header">
        {t('library.exploreHint')}
      </Text>
      <BodyMap
        side={side}
        mode={{ kind: 'select', selected }}
        onSelect={(muscle) => onSelect(muscle === selected ? undefined : muscle)}
        accessibilityLabel={t('library.bodyA11y', {
          side: t(`library.${side}`),
          muscle: selected ? muscleName(selected) : t('library.noMuscle'),
        })}
      />
      <Stack align="center">
        <Segmented
          label={t('library.side')}
          isCompact
          options={(['front', 'back'] as const).map((value) => ({
            value,
            label: t(`library.${value}`),
          }))}
          value={side}
          onChange={(value) => {
            setSide(value);
            if (selected && MUSCLE_SIDE[selected] !== value) onSelect(undefined);
          }}
        />
      </Stack>
      <Stack gap="sm">
        <Text variant="labelStrong" tone="secondary">
          {t('library.muscle')}
        </Text>
        <ChipGroup
          label={t('library.muscle')}
          options={MUSCLES.map((muscle) => ({ value: muscle, label: muscleName(muscle) }))}
          value={selected}
          onChange={onSelect}
          isClearable
          isScrollable
        />
      </Stack>
    </Card>
  );
}
