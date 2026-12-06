import {
  addMove,
  customPlanId,
  defaultMove,
  MOVE_LIMITS,
  removeMove,
  updateMove,
  type MoveChange,
  type PlannedWorkout,
} from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  Button,
  EmptyState,
  ErrorState,
  ExerciseRow,
  Screen,
  SectionHeader,
  Skeleton,
  TextField,
  Toast,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useExercises } from '@/features/library';
import { useChangeWorkout, useDoseLabel, usePlannedEntries, useSaveEntry } from '@/features/plan';
import { useUndoable } from '@/hooks/use-undoable';

import { ExercisePickerSheet } from '../components/exercise-picker-sheet';
import { MoveDoseSheet } from '../components/move-dose-sheet';
import { useDayLabels } from '../hooks/use-day-labels';

/** Build or change a workout on the calendar: its name, its moves, and each move's dose. */
export function WorkoutEditorScreen({ entryId }: { entryId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const entries = usePlannedEntries();
  const exercises = useExercises();
  const found = entries.data?.find((entry) => entry.id === entryId);
  const workout = found?.kind === 'workout' ? found : undefined;
  const states = (
    <>
      {entries.isPending || exercises.isPending ? (
        <Skeleton accessibilityLabel={t('common.loading')} lines={5} />
      ) : null}
      {entries.isError || exercises.isError ? (
        <ErrorState
          message={t('planAhead.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void entries.refetch();
            void exercises.refetch();
          }}
        />
      ) : null}
      {entries.isSuccess && !workout ? (
        <EmptyState
          icon="calendar"
          title={t('errors.notFound')}
          body={t('planner.editor.notFound')}
          action={{ label: t('common.back'), onPress: router.back }}
        />
      ) : null}
    </>
  );
  if (!workout || !exercises.isSuccess) {
    return (
      <Screen title={t('planner.editor.title')} onBack={router.back} backLabel={t('common.back')}>
        {states}
      </Screen>
    );
  }
  return <Editor key={workout.id} workout={workout} />;
}

function Editor({ workout }: { workout: PlannedWorkout }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const labels = useDayLabels();
  const { data: library = [] } = useExercises();
  const saveEntry = useSaveEntry();
  const changeWorkout = useChangeWorkout(workout);
  const dose = useDoseLabel();
  const [name, setName] = useState(workout.name ?? '');
  const [isPicking, setPicking] = useState(false);
  const [dosing, setDosing] = useState<string | null>(null);
  const { toast, run } = useUndoable();
  const exerciseOf = (id: string) => library.find((exercise) => exercise.id === id);
  /** Undo puts back the exact copy a change was built on. */
  const save = (next: PlannedWorkout) => saveEntry.mutate(next);
  const saveName = () => {
    const trimmed = name.trim();
    changeWorkout((current) => ({ ...current, name: trimmed === '' ? null : trimmed }));
  };
  const add = (exerciseId: string) => {
    const exercise = exerciseOf(exerciseId);
    if (exercise) {
      changeWorkout((current) => addMove(current, defaultMove(exercise.id, exercise.setKind)));
    }
  };
  const change = (exerciseId: string, moveChange: MoveChange) =>
    changeWorkout((current) => updateMove(current, exerciseId, moveChange));
  const canStart = workout.moves.length > 0;

  return (
    <Screen
      title={t('planner.editor.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      {...(toast
        ? {
            toast: (
              <Toast
                message={toast.message}
                icon="delete"
                action={{ label: t('common.undo'), onPress: toast.onUndo }}
              />
            ),
          }
        : {})}
      footer={
        <Button
          label={t('planner.editor.addMoves')}
          size="lg"
          leadingIcon="add"
          onPress={() => setPicking(true)}
          testID="editor-add-moves"
        />
      }
    >
      <TextField
        label={t('planner.editor.name')}
        placeholder={t('planner.editor.namePlaceholder')}
        value={name}
        onChangeText={setName}
        onBlur={saveName}
      />
      <SectionHeader title={t('planner.editor.moves')} meta={labels.long(workout.day)} />
      {workout.moves.length === 0 ? (
        <EmptyState
          icon="train"
          title={t('planner.editor.emptyTitle')}
          body={t('planner.editor.emptyBody')}
        />
      ) : null}
      {workout.moves.map((move) => {
        const exercise = exerciseOf(move.exerciseId);
        return (
          <ExerciseRow
            key={move.exerciseId}
            title={exercise?.name[locale] ?? move.exerciseId}
            subtitle={exercise ? dose({ ...move, exercise }) : ''}
            primary={exercise?.primaryMuscles ?? []}
            secondary={exercise?.secondaryMuscles ?? []}
            accessibilityHint={t('planner.edit')}
            onPress={() => setDosing(move.exerciseId)}
          />
        );
      })}
      {canStart ? (
        <Button
          label={t('planner.editor.start')}
          variant="secondary"
          leadingIcon="play"
          onPress={() =>
            router.push({
              pathname: '/workout/[planId]',
              params: { planId: customPlanId(workout.id) },
            })
          }
        />
      ) : null}
      <ExercisePickerSheet
        isOpen={isPicking}
        addedIds={workout.moves.map((move) => move.exerciseId)}
        isFull={workout.moves.length >= MOVE_LIMITS.moves}
        onPick={add}
        onClose={() => setPicking(false)}
      />
      <MoveDoseSheet
        move={workout.moves.find((move) => move.exerciseId === dosing) ?? null}
        exercise={dosing ? exerciseOf(dosing) : undefined}
        onChange={change}
        onRemove={(exerciseId) => {
          let before = workout;
          run(
            t('planner.editor.moveRemoved'),
            () => {
              before = changeWorkout((current) => removeMove(current, exerciseId));
            },
            () => save(before),
          );
        }}
        onHowTo={(exerciseId) =>
          router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId } })
        }
        onClose={() => setDosing(null)}
      />
    </Screen>
  );
}
