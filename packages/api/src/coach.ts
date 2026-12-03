// Contract for the AI coach: the `coach` Edge Function payloads and `coach_messages` rows.
// The Edge Function (Deno) imports this file too, with `@fitness/core` mapped to
// packages/core/src/coach/coach-rules.ts, so import only coach-rules exports from core here.
import {
  COACH_SAFETY_FLAGS,
  COACH_TOPICS,
  MAX_REST_SEC,
  MIN_EXERCISES,
  MIN_REST_SEC,
  type CoachSafetyFlag,
  type CoachTopic,
  type PlanChange,
} from '@fitness/core';
import { z } from 'zod';

export const COACH_MESSAGE_MAX_CHARS = 1000;
/** Coach replies are short by design; this is a hard cap on what we store. */
export const COACH_REPLY_MAX_CHARS = 4000;

export const planChangeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('scale_volume'), setsDelta: z.union([z.literal(-1), z.literal(1)]) }),
  z.object({ kind: z.literal('shorter_session'), maxExercises: z.int().min(MIN_EXERCISES) }),
  z.object({
    kind: z.literal('adjust_rest'),
    restSec: z.int().min(MIN_REST_SEC).max(MAX_REST_SEC),
  }),
]) satisfies z.ZodType<PlanChange>;

export const proposalStatusSchema = z.enum(['pending', 'accepted', 'rejected']);
export type ProposalStatus = z.infer<typeof proposalStatusSchema>;

/** What the coach proposed, with its human-readable reason (product plan: explain every change). */
export const proposalSchema = z.object({
  change: planChangeSchema,
  reason: z.string().max(COACH_REPLY_MAX_CHARS).nullable(),
});
export type PlanChangeProposal = z.infer<typeof proposalSchema>;

export const coachSendRequestSchema = z.object({
  /** Client UUID, so a retried send never stores the message twice. */
  clientMessageId: z.uuid(),
  message: z.string().trim().min(1).max(COACH_MESSAGE_MAX_CHARS),
  locale: z.enum(['en', 'ur']),
});
export type CoachSendRequest = z.infer<typeof coachSendRequestSchema>;

/** `coach_messages` row, as Postgres returns it. */
export const coachMessageRowSchema = z.object({
  id: z.uuid(),
  role: z.enum(['user', 'coach']),
  source: z.enum(['user', 'ai', 'rules']),
  content: z.string().max(COACH_REPLY_MAX_CHARS).nullable(),
  topic: z.enum(COACH_TOPICS).nullable(),
  safety_flags: z.array(z.enum(COACH_SAFETY_FLAGS)),
  proposal: proposalSchema.nullable(),
  proposal_status: proposalStatusSchema.nullable(),
  created_at: z.iso.datetime({ offset: true }),
});
export type CoachMessageRow = z.infer<typeof coachMessageRowSchema>;

export const COACH_ERROR_CODES = ['auth', 'validation', 'quota', 'unknown'] as const;
export const coachSendResponseSchema = z.union([
  z.object({ data: z.object({ reply: coachMessageRowSchema }) }),
  z.object({ error: z.object({ code: z.enum(COACH_ERROR_CODES), message: z.string() }) }),
]);
export type CoachSendResponse = z.infer<typeof coachSendResponseSchema>;

export interface CoachMessage {
  readonly id: string;
  readonly role: 'user' | 'coach';
  readonly source: 'user' | 'ai' | 'rules';
  /** Model or user text; null when the app renders a canned topic from i18n. */
  readonly text: string | null;
  readonly topic: CoachTopic | null;
  readonly safetyFlags: readonly CoachSafetyFlag[];
  readonly proposal: (PlanChangeProposal & { readonly status: ProposalStatus }) | null;
  /** Epoch ms. */
  readonly createdAt: number;
}

export const parseCoachMessageRow = (input: unknown): CoachMessage => {
  const row = coachMessageRowSchema.parse(input);
  return {
    id: row.id,
    role: row.role,
    source: row.source,
    text: row.content,
    topic: row.topic,
    safetyFlags: row.safety_flags,
    proposal: row.proposal ? { ...row.proposal, status: row.proposal_status ?? 'pending' } : null,
    createdAt: Date.parse(row.created_at),
  };
};
