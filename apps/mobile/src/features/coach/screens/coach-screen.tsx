import { isAppError } from '@fitness/core';
import { EmptyState, ErrorState, Screen, Skeleton, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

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
  const sendText = (text: string) => send.mutate(userMessage(text));
  const sendError = send.error
    ? isAppError(send.error) && send.error.code === 'quota'
      ? t('errors.quota')
      : t('coach.sendError')
    : undefined;

  return (
    <Screen
      isPinnedToEnd
      footer={<CoachComposer onSend={sendText} isSending={send.isPending} error={sendError} />}
    >
      <Stack gap="xs">
        <Text variant="headline" accessibilityRole="header">
          {t('coach.title')}
        </Text>
        <Text variant="body" tone="secondary">
          {t('coach.subtitle')}
        </Text>
      </Stack>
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
      {send.isPending ? (
        <Text variant="caption" tone="secondary" accessibilityLiveRegion="polite">
          {t('coach.typing')}
        </Text>
      ) : null}
      {messages.isSuccess && !send.isPending ? <QuickReplies onPick={sendText} /> : null}
    </Screen>
  );
}
