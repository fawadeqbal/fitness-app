import { isAppError, primaryPlanAction } from '@fitness/core';
import { CoachHeader, EmptyState, ErrorState, Screen, Skeleton, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { OfflineNotice } from '@/features/offline';
import { ProNudge, useEntitlements } from '@/features/pro';
import { useIsOnline } from '@/lib/query-network';

import { CoachComposer } from '../components/coach-composer';
import { CoachMessageView } from '../components/coach-message';
import { QuickReplies } from '../components/quick-replies';
import {
  useCoachMessages,
  useDecideProposal,
  useSendCoachMessage,
  userMessage,
} from '../hooks/use-coach';

/** Chat with Max: answers questions and proposes plan changes the person accepts or rejects. */
export function CoachScreen() {
  const { t } = useTranslation();
  const messages = useCoachMessages();
  const send = useSendCoachMessage();
  const decide = useDecideProposal();
  const plan = useEntitlements();
  // Replies come from the coach service: offline, the chat stays readable and sending waits.
  const isOnline = useIsOnline();
  const sendText = (text: string) => send.mutate(userMessage(text));
  const isAtLimit = isAppError(send.error) && send.error.code === 'quota';
  // Free with the paywall on: the limit comes with a way to more replies instead of an error.
  const isProOffered = isAtLimit && primaryPlanAction(plan) === 'subscribe';
  const sendError =
    !send.error || isProOffered ? undefined : t(isAtLimit ? 'errors.quota' : 'coach.sendError');

  return (
    <Screen
      isPinnedToEnd
      topBar={
        <CoachHeader
          name={t('coach.name')}
          status={send.isPending ? t('coach.typing') : t('coach.status')}
        />
      }
      footer={
        <Stack gap="sm">
          <OfflineNotice message={t('offline.coach')} />
          {isProOffered ? (
            <ProNudge message={t('pro.nudge.coachLimit', { count: plan.coachRepliesPerDay })} />
          ) : null}
          {messages.isSuccess && isOnline && !send.isPending && !isAtLimit ? (
            <QuickReplies onPick={sendText} />
          ) : null}
          <CoachComposer
            onSend={sendText}
            isSending={send.isPending}
            isOffline={!isOnline}
            error={sendError}
          />
        </Stack>
      }
    >
      {messages.isPending ? <Skeleton accessibilityLabel={t('common.loading')} lines={4} /> : null}
      {messages.isError ? (
        <ErrorState
          message={t('coach.loadError')}
          retryLabel={t('common.retry')}
          onRetry={() => void messages.refetch()}
        />
      ) : null}
      {messages.isSuccess && messages.data.length === 0 ? (
        <EmptyState icon="coach" title={t('coach.emptyTitle')} body={t('coach.emptyBody')} />
      ) : null}
      {messages.data?.map((message) => (
        <CoachMessageView
          key={message.id}
          message={message}
          onDecide={(messageId, status) => decide.mutate({ messageId, status })}
        />
      ))}
    </Screen>
  );
}
