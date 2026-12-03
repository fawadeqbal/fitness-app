import type { CoachMessage } from '@fitness/api';
import type { PlanChange } from '@fitness/core';
import { useQuery } from '@tanstack/react-query';

import { useRepositories } from '@/providers/repositories';

import { coachKeys } from './coach-keys';

const NONE: readonly PlanChange[] = [];

export const acceptedChanges = (messages: readonly CoachMessage[]): readonly PlanChange[] =>
  messages.flatMap((message) =>
    message.proposal?.status === 'accepted' ? [message.proposal.change] : [],
  );

/**
 * Plan changes the person accepted from the coach, oldest first. Derived from the chat (the
 * single source of truth), never stored separately. Plans apply these with `applyPlanChanges`.
 */
export function useAcceptedPlanChanges(): readonly PlanChange[] {
  const { coach } = useRepositories();
  const { data } = useQuery({
    queryKey: coachKeys.messages(),
    queryFn: () => coach.listMessages(),
    select: acceptedChanges,
  });
  return data ?? NONE;
}
