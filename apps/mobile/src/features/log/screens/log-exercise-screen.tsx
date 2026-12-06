import { MOVE_LIMITS, WEIGHT_STEP, type LibraryExercise, type LoggedSet } from '@fitness/core';
import type { Locale } from '@fitness/i18n';
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  ListRow,
  Screen,
  SectionHeader,
  Segmented,
  Skeleton,
  Stack,
  Stepper,
  Text,
  Toast,
} from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useExercises } from '@/features/library';
import { useUndoable } from '@/hooks/use-undoable';

import { useFreeLog, type LogWhen } from '../hooks/use-free-log';

const TIMED_STEP_SEC = 5;
const WHEN: readonly LogWhen[] = ['today', 'yesterday'];

/** Log any move at any time: set the reps and weight, then log each set. Undo on every log. */
export function LogExerciseScreen({ exerciseId }: { exerciseId: string }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale;
  const router = useRouter();
  const exercises = useExercises();
  const exercise = exercises.data?.find((candidate) => candidate.id === exerciseId);
  if (!exercise) {
    return (
      <Screen title={t('logAnytime.title')} onBack={router.back} backLabel={t('common.back')}>
        {exercises.isPending ? (
          <Skeleton accessibilityLabel={t('common.loading')} lines={5} />
        ) : null}
        {exercises.isError ? (
          <ErrorState
            message={t('library.loadError')}
            retryLabel={t('common.retry')}
            onRetry={() => void exercises.refetch()}
          />
        ) : null}
        {exercises.isSuccess ? (
          <EmptyState icon="search" title={t('library.detail.notFound')} body="" />
        ) : null}
      </Screen>
    );
  }
  return <FreeLog exercise={exercise} title={exercise.name[locale]} />;
}

function FreeLog({ exercise, title }: { exercise: LibraryExercise; title: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const log = useFreeLog(exercise);
  const { toast, run } = useUndoable();
  const step = log.isTimed ? TIMED_STEP_SEC : 1;
  const limits = log.isTimed ? MOVE_LIMITS.seconds : MOVE_LIMITS.reps;
  const what = t(log.isTimed ? 'planner.editor.seconds' : 'planner.editor.reps');
  const doseOf = (set: LoggedSet) => {
    if (set.kind === 'timed') return t('logAnytime.doseSeconds', { value: set.value });
    return set.weightKg === null
      ? t('logAnytime.dose', { value: set.value })
      : t('logAnytime.doseWeight', { value: set.value, weight: set.weightKg });
  };
  const logSet = () => {
    let logged: LoggedSet | null = null;
    run(
      t('logAnytime.setLogged'),
      () => {
        logged = log.logSet();
      },
      () => logged && log.removeSet(logged),
    );
  };
  const remove = (set: LoggedSet) =>
    run(
      t('logAnytime.setRemoved'),
      () => log.removeSet(set),
      () => log.restoreSet(set),
    );

  return (
    <Screen
      title={title}
      onBack={router.back}
      backLabel={t('common.back')}
      footer={
        <Button
          label={t('logAnytime.logSet', { number: log.sets.length + 1 })}
          size="lg"
          leadingIcon="check"
          onPress={logSet}
          testID="log-set"
        />
      }
      {...(toast
        ? {
            toast: (
              <Toast
                message={toast.message}
                icon="checkCircle"
                action={{ label: t('common.undo'), onPress: toast.onUndo }}
              />
            ),
          }
        : {})}
    >
      <Segmented
        label={t('logAnytime.when')}
        options={WHEN.map((value) => ({ value, label: t(`logAnytime.${value}`) }))}
        value={log.when}
        onChange={log.setWhen}
      />
      <Stack direction="row" gap="sm">
        <Stepper
          label={what}
          value={String(log.value)}
          decreaseLabel={t('planner.editor.fewer', { what })}
          increaseLabel={t('planner.editor.more', { what })}
          onDecrease={() => log.setValue(Math.max(limits.min, log.value - step))}
          onIncrease={() => log.setValue(Math.min(limits.max, log.value + step))}
          isDecreaseDisabled={log.value <= limits.min}
        />
        {exercise.equipment === 'none' ? null : (
          <Stepper
            label={t('planner.editor.weight')}
            value={log.weightKg === 0 ? t('planner.editor.bodyweight') : String(log.weightKg)}
            {...(log.weightKg === 0 ? {} : { unit: t('planner.editor.kg') })}
            decreaseLabel={t('planner.editor.fewer', { what: t('planner.editor.weight') })}
            increaseLabel={t('planner.editor.more', { what: t('planner.editor.weight') })}
            onDecrease={() => log.setWeightKg(Math.max(0, log.weightKg - WEIGHT_STEP.kg))}
            onIncrease={() =>
              log.setWeightKg(Math.min(MOVE_LIMITS.weightKg.max, log.weightKg + WEIGHT_STEP.kg))
            }
            isDecreaseDisabled={log.weightKg === 0}
          />
        )}
      </Stack>
      <SectionHeader title={t('logAnytime.logged')} />
      {log.sets.length === 0 ? (
        <Text variant="body" tone="tertiary">
          {t('logAnytime.emptyBody')}
        </Text>
      ) : null}
      {log.sets.map((set) => (
        <ListRow
          key={set.id}
          icon="checkCircle"
          iconTone="success"
          title={t('logAnytime.setLine', { number: set.setNumber, dose: doseOf(set) })}
          trailing={
            <IconButton
              icon="delete"
              isQuiet
              accessibilityLabel={t('logAnytime.removeSet', { number: set.setNumber })}
              onPress={() => remove(set)}
            />
          }
        />
      ))}
      <Button
        label={t('planner.editor.howTo')}
        variant="ghost"
        leadingIcon="info"
        onPress={() =>
          router.push({ pathname: '/exercise/[exerciseId]', params: { exerciseId: exercise.id } })
        }
      />
    </Screen>
  );
}
