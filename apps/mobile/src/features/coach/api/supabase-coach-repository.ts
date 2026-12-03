import { coachSendResponseSchema, parseCoachMessageRow, type CoachMessage } from '@fitness/api';
import { appError, type AppErrorCode } from '@fitness/core';

import type { AppSupabaseClient } from '@/lib/supabase';
import { toAppError } from '@/lib/supabase-errors';

import { COACH_HISTORY_LIMIT, type CoachRepository } from './coach-repository';

const COLUMNS =
  'id, role, source, content, topic, safety_flags, proposal, proposal_status, created_at';

const ERROR_CODE: Readonly<Record<string, AppErrorCode>> = {
  auth: 'auth',
  validation: 'validation',
  quota: 'quota',
};

/** Reads the typed `{ error: { code } }` body an Edge Function returns with a non-2xx status. */
async function functionErrorCode(error: unknown): Promise<AppErrorCode> {
  const context = (error as { context?: unknown }).context;
  if (!(context instanceof Response)) return 'network';
  const body = coachSendResponseSchema.safeParse(await context.json().catch(() => null));
  return body.success && 'error' in body.data
    ? (ERROR_CODE[body.data.error.code] ?? 'unknown')
    : 'unknown';
}

/** Chat history from `coach_messages` (RLS: own rows); replies from the `coach` Edge Function. */
export function createSupabaseCoachRepository(client: AppSupabaseClient): CoachRepository {
  return {
    async listMessages(): Promise<CoachMessage[]> {
      const { data, error } = await client
        .from('coach_messages')
        .select(COLUMNS)
        .order('created_at', { ascending: false })
        .limit(COACH_HISTORY_LIMIT);
      if (error) throw toAppError(error);
      return data.map(parseCoachMessageRow).reverse();
    },
    async send(request): Promise<CoachMessage> {
      const { data, error } = await client.functions.invoke('coach', { body: request });
      if (error) throw appError(await functionErrorCode(error), error);
      const body = coachSendResponseSchema.parse(data);
      if ('error' in body) throw appError(ERROR_CODE[body.error.code] ?? 'unknown');
      return parseCoachMessageRow(body.data.reply);
    },
    async decide(messageId, status) {
      const { error } = await client
        .from('coach_messages')
        .update({ proposal_status: status })
        .eq('id', messageId);
      if (error) throw toAppError(error);
    },
  };
}
