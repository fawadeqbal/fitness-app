import {
  coachMessageRowSchema,
  parseCoachMessageRow,
  type CoachMessage,
  type CoachMessageRow,
} from '@fitness/api';
import { detectSafetyFlags, ruleBasedReply } from '@fitness/core';
import { z } from 'zod';

import type { KeyValueStore } from '@/lib/key-value-store';

import { COACH_HISTORY_LIMIT, type CoachRepository } from './coach-repository';

const STORAGE_KEY = 'coach-messages';
const rowsSchema = z.array(coachMessageRowSchema);

interface LocalCoachOptions {
  store: KeyValueStore;
  clock: () => number;
  newId: () => string;
}

/**
 * Prototype mode (no Supabase configured): the same rule coach and guardrails the Edge Function
 * uses without an AI key, with the chat kept on this device.
 */
export function createLocalCoachRepository({
  store,
  clock,
  newId,
}: LocalCoachOptions): CoachRepository {
  const read = (): CoachMessageRow[] => {
    const raw = store.getString(STORAGE_KEY);
    if (!raw) return [];
    const parsed = rowsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  };
  const write = (rows: CoachMessageRow[]) =>
    store.set(STORAGE_KEY, JSON.stringify(rows.slice(-COACH_HISTORY_LIMIT)));
  const at = () => new Date(clock()).toISOString();

  return {
    listMessages: async () => read().map(parseCoachMessageRow),
    async send({ clientMessageId, message }): Promise<CoachMessage> {
      const rows = read();
      const flags = detectSafetyFlags(message);
      const { topic, change } = ruleBasedReply(message);
      const userRow: CoachMessageRow = {
        id: clientMessageId,
        role: 'user',
        source: 'user',
        content: message,
        topic: null,
        safety_flags: [],
        proposal: null,
        proposal_status: null,
        created_at: at(),
      };
      const reply: CoachMessageRow = {
        id: newId(),
        role: 'coach',
        source: 'rules',
        content: null,
        topic,
        safety_flags: flags,
        proposal: change ? { change, reason: null } : null,
        proposal_status: change ? 'pending' : null,
        created_at: at(),
      };
      const withUser = rows.some((row) => row.id === clientMessageId) ? rows : [...rows, userRow];
      write([...withUser, reply]);
      return parseCoachMessageRow(reply);
    },
    async decide(messageId, status) {
      write(
        read().map((row) => (row.id === messageId ? { ...row, proposal_status: status } : row)),
      );
    },
  };
}
