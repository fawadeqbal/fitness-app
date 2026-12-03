import { toIsoDay, type ChallengeEntry } from '@fitness/core';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { useServices } from '@/providers/services';
import { Button, Drawer, useToast } from '@/ui';

import { useDeleteChallenge, useSaveChallenge } from '../hooks/use-challenges';
import { emptyChallengeForm, fromChallengeForm, toChallengeForm } from '../schemas';
import { ChallengeForm } from './challenge-form';
import styles from './challenges.module.css';

const FORM_ID = 'challenge-form';

export function ChallengeDrawer({
  challenge,
  isOpen,
  onClose,
}: {
  challenge: ChallengeEntry | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { clock, newId } = useServices();
  const toast = useToast();
  const save = useSaveChallenge();
  const remove = useDeleteChallenge();
  const failure = save.error ?? remove.error;

  const handleDelete = (target: ChallengeEntry) =>
    remove.mutate(target, {
      onSuccess: () => {
        onClose();
        toast({
          message: t('challenges.deletedToast', { title: target.title.en }),
          onUndo: () => save.mutate({ challenge: target, isNew: true }),
        });
      },
    });

  return (
    <Drawer
      isOpen={isOpen}
      title={
        challenge
          ? t('challenges.editTitle', { title: challenge.title.en })
          : t('challenges.newTitle')
      }
      onClose={onClose}
      footer={
        <>
          {challenge ? (
            <Button
              variant="ghost"
              onClick={() => handleDelete(challenge)}
              disabled={remove.isPending}
            >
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
      {failure ? (
        <p role="alert" className={styles.error}>
          {t(asMessageKey(failure.messageKey))}
        </p>
      ) : null}
      <ChallengeForm
        formId={FORM_ID}
        initial={challenge ? toChallengeForm(challenge) : emptyChallengeForm(toIsoDay(clock()))}
        onSubmit={(values) =>
          save.mutate(
            {
              challenge: fromChallengeForm(challenge?.id ?? newId(), values),
              isNew: challenge === null,
            },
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
