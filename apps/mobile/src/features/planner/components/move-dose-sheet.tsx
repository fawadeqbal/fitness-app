import {
  WEIGHT_STEP,
  type LibraryExercise,
  type MoveChange,
  type PlannedMove,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import { BottomSheet, Button, ListRow, Stack, Stepper } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

const TIMED_STEP_SEC = 5;

interface MoveDoseSheetProps {
  move: PlannedMove | null;
  exercise: LibraryExercise | undefined;
  onChange: (exerciseId: string, change: MoveChange) => void;
  onRemove: (exerciseId: string) => void;
  onHowTo: (exerciseId: string) => void;
  onClose: () => void;
}

/** Sets, reps (or seconds) and weight for one move, with big steppers; changes save at once. */
export function MoveDoseSheet({
  move,
  exercise,
  onChange,
  onRemove,
  onHowTo,
  onClose,
}: MoveDoseSheetProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  if (!move) return null;
  const isTimed = move.kind === 'timed';
  const targetWhat = t(isTimed ? 'planner.editor.seconds' : 'planner.editor.reps');
  const targetStep = isTimed ? TIMED_STEP_SEC : 1;
  const weight = move.targetWeightKg ?? 0;
  const id = move.exerciseId;
  const stepper = (what: string) => ({
    decreaseLabel: t('planner.editor.fewer', { what }),
    increaseLabel: t('planner.editor.more', { what }),
  });

  return (
    <BottomSheet
      isOpen
      title={exercise?.name[locale] ?? id}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      <Stack direction="row" gap="sm">
        <Stepper
          label={t('planner.editor.sets')}
          value={String(move.sets)}
          {...stepper(t('planner.editor.sets'))}
          onDecrease={() => onChange(id, { sets: move.sets - 1 })}
          onIncrease={() => onChange(id, { sets: move.sets + 1 })}
          isDecreaseDisabled={move.sets <= 1}
        />
        <Stepper
          label={targetWhat}
          value={String(move.target)}
          {...stepper(targetWhat)}
          onDecrease={() => onChange(id, { target: move.target - targetStep })}
          onIncrease={() => onChange(id, { target: move.target + targetStep })}
          isDecreaseDisabled={move.target <= targetStep}
        />
      </Stack>
      {exercise?.equipment === 'none' ? null : (
        <Stepper
          label={t('planner.editor.weight')}
          value={weight === 0 ? t('planner.editor.bodyweight') : String(weight)}
          {...(weight === 0 ? {} : { unit: t('planner.editor.kg') })}
          {...stepper(t('planner.editor.weight'))}
          onDecrease={() => onChange(id, { targetWeightKg: weight - WEIGHT_STEP.kg })}
          onIncrease={() => onChange(id, { targetWeightKg: weight + WEIGHT_STEP.kg })}
          isDecreaseDisabled={weight === 0}
        />
      )}
      <ListRow
        icon="info"
        title={t('planner.editor.howTo')}
        onPress={() => {
          onClose();
          onHowTo(id);
        }}
      />
      <ListRow
        icon="delete"
        title={t('planner.editor.removeMove')}
        isDestructive
        testID="remove-move"
        onPress={() => {
          onClose();
          onRemove(id);
        }}
      />
      <Button label={t('planner.editor.done')} size="lg" onPress={onClose} />
    </BottomSheet>
  );
}
