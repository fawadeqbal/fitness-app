import type { CoachMessage, ProposalStatus } from '@fitness/api';
import type { Locale } from '@fitness/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { now } from '@/lib/clock';
import { newId } from '@/lib/ids';
import { reportError } from '@/lib/report-error';
import { useRepositories } from '@/providers/repositories';

import { coachKeys } from './coach-keys';

export function useCoachMessages() {
  const { coach } = useRepositories();
  return useQuery({ queryKey: coachKeys.messages(), queryFn: () => coach.listMessages() });
}

type Messages = CoachMessage[] | undefined;

/** Optimistic: the person's bubble shows at once; the coach reply is appended when it arrives. */
export function useSendCoachMessage() {
  const { coach } = useRepositories();
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();
  const key = coachKeys.messages();
  return useMutation({
    mutationFn: (message: CoachMessage) =>
      coach.send({
        clientMessageId: message.id,
        message: message.text ?? '',
        locale: i18n.language as Locale,
      }),
    onMutate: async (message: CoachMessage) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Messages>(key);
      queryClient.setQueryData<Messages>(key, (old) => [...(old ?? []), message]);
      return { previous };
    },
    onSuccess: (reply) => {
      queryClient.setQueryData<Messages>(key, (old) => [...(old ?? []), reply]);
    },
    onError: (_error, _message, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
  });
}

/** Builds the person's message with a client id, so a retried send is stored once. */
export const userMessage = (text: string): CoachMessage => ({
  id: newId(),
  role: 'user',
  source: 'user',
  text: text.trim(),
  topic: null,
  safetyFlags: [],
  proposal: null,
  createdAt: now(),
});

/** Accept, reject or undo a proposal. Optimistic, with rollback on error. */
export function useDecideProposal() {
  const { coach } = useRepositories();
  const queryClient = useQueryClient();
  const key = coachKeys.messages();
  return useMutation({
    mutationFn: ({ messageId, status }: { messageId: string; status: ProposalStatus }) =>
      coach.decide(messageId, status),
    onMutate: async ({ messageId, status }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Messages>(key);
      queryClient.setQueryData<Messages>(key, (old) =>
        old?.map((message) =>
          message.id === messageId && message.proposal
            ? { ...message, proposal: { ...message.proposal, status } }
            : message,
        ),
      );
      return { previous };
    },
    onError: (error, _input, context) => {
      reportError(error);
      queryClient.setQueryData(key, context?.previous);
    },
  });
}
