import type { Locale } from '@fitness/core';
import { EmptyState, ErrorState, Screen, Skeleton, Toast } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useUndoable } from '@/hooks/use-undoable';
import { now } from '@/lib/clock';
import { newId } from '@/lib/ids';

import { ChallengeRow } from '../components/challenge-row';
import {
  useChallenges,
  useJoinChallenge,
  useLeaveChallenge,
  type ChallengeView,
} from '../hooks/use-challenges';

export function ChallengesScreen() {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language === 'ur' ? 'ur' : 'en';
  const { views, isPending, isError, refetch } = useChallenges();
  const join = useJoinChallenge();
  const leave = useLeaveChallenge();
  const { toast, run } = useUndoable();
  const router = useRouter();

  const toggle = ({ challenge, joinId }: ChallengeView) => {
    const name = challenge.title[locale];
    if (joinId) {
      const existing = { id: joinId, challengeId: challenge.id, joinedAt: now() };
      run(
        t('motivation.challenges.leftToast', { name }),
        () => leave.mutate(joinId),
        () => join.mutate(existing),
      );
      return;
    }
    const created = { id: newId(), challengeId: challenge.id, joinedAt: now() };
    run(
      t('motivation.challenges.joinedToast', { name }),
      () => join.mutate(created),
      () => leave.mutate(created.id),
    );
  };

  return (
    <Screen
      title={t('motivation.challenges.title')}
      onBack={router.back}
      backLabel={t('common.back')}
      toast={
        toast ? (
          <Toast
            message={toast.message}
            icon="check"
            action={{ label: t('common.undo'), onPress: toast.onUndo }}
          />
        ) : undefined
      }
    >
      {isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={4} /> : null}
      {isError ? (
        <ErrorState
          message={t('motivation.challenges.loadError')}
          retryLabel={t('common.retry')}
          onRetry={refetch}
        />
      ) : null}
      {!isPending && !isError && views.length === 0 ? (
        <EmptyState
          icon="challenge"
          illustration="medal"
          title={t('motivation.challenges.emptyTitle')}
          body={t('motivation.challenges.emptyBody')}
        />
      ) : null}
      {views.map((view) => (
        <ChallengeRow key={view.challenge.id} view={view} onToggleJoin={() => toggle(view)} />
      ))}
    </Screen>
  );
}
