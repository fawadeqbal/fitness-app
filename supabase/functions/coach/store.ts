import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { coachMessageRowSchema, type CoachMessageRow } from '../../../packages/api/src/coach.ts';
import type { CoachStore } from './handler.ts';

const COLUMNS =
  'id, role, source, content, topic, safety_flags, proposal, proposal_status, created_at';

/** The part of plan_entitlements() the coach needs. */
const entitlementsSchema = z.object({ coach_replies_per_day: z.number().int().min(0) });

const raise = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

/**
 * Supabase-backed store. Uses the service-role client because only the server may write
 * coach replies (RLS lets people insert their own `user` messages only); every query is
 * scoped to the verified user id.
 */
export function createSupabaseCoachStore(admin: SupabaseClient): CoachStore {
  const table = () => admin.from('coach_messages');
  return {
    async saveUserMessage(userId, request) {
      const { error } = await table().upsert(
        {
          id: request.clientMessageId,
          user_id: userId,
          role: 'user',
          source: 'user',
          content: request.message,
        },
        { onConflict: 'id', ignoreDuplicates: true },
      );
      raise(error);
    },
    async countCoachRepliesSince(userId, sinceIso) {
      const { count, error } = await table()
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('role', 'coach')
        .gte('created_at', sinceIso);
      raise(error);
      return count ?? 0;
    },
    async loadHistory(userId, limit) {
      const { data, error } = await table()
        .select(COLUMNS)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      raise(error);
      return (data ?? []).map((row) => coachMessageRowSchema.parse(row)).reverse();
    },
    async countWorkoutsSince(userId, sinceIso) {
      const { count, error } = await admin
        .from('workout_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('started_at', sinceIso);
      raise(error);
      return count ?? 0;
    },
    async coachRepliesPerDay(userId) {
      const { data, error } = await admin.rpc('plan_entitlements', { target_user_id: userId });
      raise(error);
      return entitlementsSchema.parse(data).coach_replies_per_day;
    },
    async saveCoachReply(userId, reply) {
      const { data, error } = await table()
        .insert({ ...reply, user_id: userId })
        .select(COLUMNS)
        .single();
      raise(error);
      return coachMessageRowSchema.parse(data);
    },
  };
}
