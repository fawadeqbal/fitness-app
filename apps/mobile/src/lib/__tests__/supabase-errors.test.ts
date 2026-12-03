import { toAppError } from '../supabase-errors';

describe('toAppError', () => {
  it.each([
    [{ message: 'TypeError: Network request failed' }, 'network'],
    [{ message: 'fetch failed' }, 'network'],
    [{ message: 'JWT expired', status: 401 }, 'auth'],
    [{ message: 'JWT expired', code: 'PGRST301' }, 'auth'],
    [{ message: 'Too many requests', status: 429 }, 'quota'],
    [{ message: 'new row violates row-level security policy', code: '42501' }, 'validation'],
    [{ message: 'violates check constraint', code: '23514' }, 'validation'],
    [{ message: 'invalid input syntax for type uuid', code: '22P02' }, 'validation'],
    [{ message: 'server exploded', status: 500 }, 'unknown'],
  ])('maps %o to %s', (error, code) => {
    expect(toAppError(error).code).toBe(code);
  });
});
