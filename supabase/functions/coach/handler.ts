import {
  blocksPlanChanges,
  detectSafetyFlags,
  mentionsUnsafeCalories,
  ruleBasedReply,
  sanitizePlanChange,
  type CoachSafetyFlag,
  type CoachTopic,
  type PlanChange,
} from '@fitness/core';

import {
  coachSendRequestSchema,
  type CoachMessageRow,
  type CoachSendRequest,
} from '../../../packages/api/src/coach.ts';
import type { ChatTurn, CoachModel, CoachModelOutput } from './model.ts';

/** Data access for the handler; the Supabase version lives in store.ts, tests use a fake. */
export interface CoachStore {
  saveUserMessage(userId: string, request: CoachSendRequest): Promise<void>;
  countCoachRepliesSince(userId: string, sinceIso: string): Promise<number>;
  /** Most recent messages, oldest first. */
  loadHistory(userId: string, limit: number): Promise<CoachMessageRow[]>;
  countWorkoutsSince(userId: string, sinceIso: string): Promise<number>;
  /** Replies a day the person's plan allows (plan_entitlements: Free or Pro, paywall on or off). */
  coachRepliesPerDay(userId: string): Promise<number>;
  saveCoachReply(
    userId: string,
    reply: Omit<CoachMessageRow, 'created_at'>,
  ): Promise<CoachMessageRow>;
}

export interface CoachDeps {
  /** Verifies the caller's JWT; null when missing or invalid. */
  authenticate(authorization: string | null): Promise<string | null>;
  store: CoachStore;
  /** null when no AI key is configured: the rule coach answers instead. */
  model: CoachModel | null;
  /** Optional ceiling on replies a day whatever the plan allows (COACH_DAILY_LIMIT); null = none. */
  maxDailyReplies: number | null;
  now(): number;
  newId(): string;
  /** Error reporting without personal data: a code, never the message text. */
  reportError(code: string): void;
}

const HISTORY_TURNS = 12;
/** If the plan cannot be read: the Pro allowance (plan_settings default), so nobody is cut off. */
const FALLBACK_DAILY_REPLIES = 50;
const MS_PER_DAY = 86_400_000;
const WORKOUT_CONTEXT_DAYS = 7;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });

const fail = (status: number, code: 'auth' | 'validation' | 'quota' | 'unknown', message: string) =>
  json(status, { error: { code, message } });

const startOfUtcDay = (at: number) => new Date(at - (at % MS_PER_DAY)).toISOString();

const toTurn = (row: CoachMessageRow): ChatTurn => ({
  role: row.role,
  text: row.content ?? `(gave a short tip about: ${row.topic ?? 'general'})`,
});

interface Answer {
  readonly source: 'ai' | 'rules';
  readonly text: string | null;
  readonly topic: CoachTopic | null;
  readonly change: PlanChange | null;
  readonly reason: string | null;
}

const fromRules = (message: string): Answer => {
  const { topic, change } = ruleBasedReply(message);
  return { source: 'rules', text: null, topic, change, reason: null };
};

const fromModel = (output: CoachModelOutput): Answer => ({
  source: 'ai',
  text: output.text,
  topic: null,
  change: sanitizePlanChange(output.change),
  reason: output.reason,
});

/** Guardrails applied to every answer, whoever wrote it. */
const guard = (answer: Answer, flags: readonly CoachSafetyFlag[]): Answer => {
  if (answer.text !== null && mentionsUnsafeCalories(answer.text)) {
    return { source: 'rules', text: null, topic: 'safety', change: null, reason: null };
  }
  return blocksPlanChanges(flags) ? { ...answer, change: null, reason: null } : answer;
};

async function answer(
  deps: CoachDeps,
  userId: string,
  request: CoachSendRequest,
  flags: readonly CoachSafetyFlag[],
): Promise<Answer> {
  // Urgent symptoms get the fixed safety reply at once; no model, no plan talk.
  if (flags.includes('chest_pain') || !deps.model) return fromRules(request.message);
  const since = new Date(deps.now() - WORKOUT_CONTEXT_DAYS * MS_PER_DAY).toISOString();
  const [history, workouts] = await Promise.all([
    deps.store.loadHistory(userId, HISTORY_TURNS),
    deps.store.countWorkoutsSince(userId, since),
  ]);
  try {
    const output = await deps.model.reply({
      history: history.filter((row) => row.id !== request.clientMessageId).map(toTurn),
      message: request.message,
      locale: request.locale,
      context: {
        workouts_last_7_days: workouts,
        safety_flags: flags.length > 0 ? flags.join(', ') : 'none',
      },
    });
    return output ? fromModel(output) : fromRules(request.message);
  } catch {
    // Timeouts, rate limits and outages degrade to the rule coach (rulebook: every external
    // call has a rule-based fallback).
    deps.reportError('coach_model_failed');
    return fromRules(request.message);
  }
}

/** Replies a day for this person: what their plan allows, never above the ceiling. */
async function dailyReplyLimit(deps: CoachDeps, userId: string): Promise<number> {
  let allowance = FALLBACK_DAILY_REPLIES;
  try {
    allowance = await deps.store.coachRepliesPerDay(userId);
  } catch {
    deps.reportError('coach_plan_failed');
  }
  return deps.maxDailyReplies === null ? allowance : Math.min(allowance, deps.maxDailyReplies);
}

export async function handleCoachRequest(req: Request, deps: CoachDeps): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return fail(405, 'validation', 'POST only');
  try {
    const userId = await deps.authenticate(req.headers.get('Authorization'));
    if (!userId) return fail(401, 'auth', 'Sign in to chat with the coach');
    const parsed = coachSendRequestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(400, 'validation', 'Invalid coach request');
    const request = parsed.data;

    const [used, limit] = await Promise.all([
      deps.store.countCoachRepliesSince(userId, startOfUtcDay(deps.now())),
      dailyReplyLimit(deps, userId),
    ]);
    if (used >= limit) return fail(429, 'quota', 'Daily coach limit reached');

    await deps.store.saveUserMessage(userId, request);
    const flags = detectSafetyFlags(request.message);
    const reply = guard(await answer(deps, userId, request, flags), flags);
    const saved = await deps.store.saveCoachReply(userId, {
      id: deps.newId(),
      role: 'coach',
      source: reply.source,
      content: reply.text,
      topic: reply.topic,
      safety_flags: [...flags],
      proposal: reply.change ? { change: reply.change, reason: reply.reason } : null,
      proposal_status: reply.change ? 'pending' : null,
    });
    return json(200, { data: { reply: saved } });
  } catch {
    deps.reportError('coach_request_failed');
    return fail(500, 'unknown', 'Something went wrong');
  }
}
