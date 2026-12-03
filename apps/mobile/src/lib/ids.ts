import { randomUUID } from 'expo-crypto';

/** Client-generated UUIDs make offline writes idempotent when they sync. */
export const newId = (): string => randomUUID();
