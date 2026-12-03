/** Deterministic, valid v4-shaped UUIDs for tests (Zod validates ids at the storage boundary). */
const ID_DIGITS = 12;
export const testUuid = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(ID_DIGITS, '0')}`;
