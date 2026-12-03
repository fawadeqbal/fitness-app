import type { ExerciseEntry } from '@fitness/core';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Button, Drawer, useToast } from '@/ui';

import { useDeleteExercise, useSaveExercise } from '../hooks/use-exercises';
import { emptyExerciseForm, fromExerciseForm, toExerciseForm } from '../schemas';
import { ExerciseForm } from './exercise-form';
import styles from './exercises.module.css';

const FORM_ID = 'exercise-form';

/** `entry` null + isOpen = create. Deletes are undoable by re-creating the same row. */
export function ExerciseDrawer({
  entry,
  isOpen,
  onClose,
}: {
  entry: ExerciseEntry | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const toast = useToast();
  const save = useSaveExercise();
  const remove = useDeleteExercise();
  const isNew = entry === null;

  const handleDelete = (target: ExerciseEntry) =>
    remove.mutate(target, {
      onSuccess: () => {
        onClose();
        toast({
          message: t('exercises.deletedToast', { name: target.name.en }),
          onUndo: () => save.mutate({ entry: target, isNew: true }),
        });
      },
    });

  return (
    <Drawer
      isOpen={isOpen}
      title={isNew ? t('exercises.newTitle') : t('exercises.editTitle', { name: entry.name.en })}
      onClose={onClose}
      footer={
        <>
          {entry ? (
            <Button variant="ghost" onClick={() => handleDelete(entry)} disabled={remove.isPending}>
              {t('common.delete')}
            </Button>
          ) : null}
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" form={FORM_ID} variant="primary" disabled={save.isPending}>
            {t('common.save')}
          </Button>
        </>
      }
    >
      {(save.error ?? remove.error) ? (
        <p role="alert" className={styles.error}>
          {t(asMessageKey((save.error ?? remove.error)?.messageKey ?? 'errors.unknown'))}
        </p>
      ) : null}
      <ExerciseForm
        formId={FORM_ID}
        isNew={isNew}
        initial={entry ? toExerciseForm(entry) : emptyExerciseForm}
        onSubmit={(values) =>
          save.mutate(
            { entry: fromExerciseForm(values), isNew },
            {
              onSuccess: () => {
                toast({ message: t('common.saved') });
                onClose();
              },
            },
          )
        }
      />
    </Drawer>
  );
}
