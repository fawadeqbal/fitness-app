import type { CoachMessage, CoachSendRequest, ProposalStatus } from '@fitness/api';

/** The coach chat. Supabase (Edge Function + table) or the local rule coach in prototype mode. */
export interface CoachRepository {
  /** The most recent messages, oldest first. */
  listMessages(): Promise<CoachMessage[]>;
  /** Sends the person's message and resolves with the coach's reply. */
  send(request: CoachSendRequest): Promise<CoachMessage>;
  /** Accept, reject, or (with `pending`) undo a decision on a coach proposal. */
  decide(messageId: string, status: ProposalStatus): Promise<void>;
}

export const COACH_HISTORY_LIMIT = 50;
