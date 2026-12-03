import type { CoachMessage, ProposalStatus } from '@fitness/api';
import { CoachBubble, PlanChangeCard, Stack } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { planChangeTitle, safetyText, topicText } from './coach-copy';

interface CoachMessageViewProps {
  message: CoachMessage;
  onDecide: (messageId: string, status: ProposalStatus) => void;
}

/** One chat message: safety notes first, then the text, then any plan change to decide on. */
export function CoachMessageView({ message, onDecide }: CoachMessageViewProps) {
  const { t } = useTranslation();
  const isCoach = message.role === 'coach';
  const author = isCoach ? t('coach.subtitle') : t('coach.you');
  // The fixed safety reply is replaced by the specific notes for each flag.
  const isCannedSafety = message.topic === 'safety' && message.safetyFlags.length > 0;
  const text =
    message.text ?? (message.topic && !isCannedSafety ? topicText(t, message.topic) : null);
  const { proposal } = message;

  return (
    <Stack gap="sm">
      {isCoach
        ? message.safetyFlags.map((flag) => (
            <CoachBubble
              key={flag}
              from="coach"
              authorLabel={author}
              text={safetyText(t, flag)}
              isAlert
              alertTitle={t('coach.safetyTitle')}
            />
          ))
        : null}
      {text ? (
        <CoachBubble
          from={message.role}
          authorLabel={author}
          text={text}
          {...(message.source === 'rules' && !isCannedSafety ? { badge: t('coach.quickTip') } : {})}
        />
      ) : null}
      {proposal ? (
        <PlanChangeCard
          eyebrow={t('coach.proposal.eyebrow')}
          title={planChangeTitle(t, proposal.change)}
          reason={proposal.reason}
          status={proposal.status}
          labels={{
            accept: t('coach.proposal.accept'),
            reject: t('coach.proposal.reject'),
            accepted: t('coach.proposal.accepted'),
            rejected: t('coach.proposal.rejected'),
            undo: t('coach.proposal.undo'),
          }}
          onAccept={() => onDecide(message.id, 'accepted')}
          onReject={() => onDecide(message.id, 'rejected')}
          onUndo={() => onDecide(message.id, 'pending')}
        />
      ) : null}
    </Stack>
  );
}
