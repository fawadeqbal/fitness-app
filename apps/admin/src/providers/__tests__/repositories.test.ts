import { createSupabaseChallengesRepository } from '@/features/challenges';
import { createSupabaseExercisesRepository } from '@/features/exercises';
import { createSupabaseStatsRepository } from '@/features/overview';
import { createSupabaseUsersRepository } from '@/features/users';
import type { AdminSupabaseClient } from '@/lib/supabase';
import { makeChallenge, makeExercise } from '@/test-utils/fake-services';

type Result = { data: unknown; error: { message: string; code?: string } | null };

/** A chainable stand-in for the query builder: every call is recorded, the result is fixed. */
function fakeClient(result: Result) {
  const calls: Array<[string, unknown[]]> = [];
  const builder: Record<string, unknown> = {};
  for (const method of ['select', 'insert', 'update', 'delete', 'eq', 'order', 'limit', 'single']) {
    builder[method] = (...args: unknown[]) => {
      calls.push([method, args]);
      return builder;
    };
  }
  builder.then = (resolve: (value: Result) => unknown) => Promise.resolve(result).then(resolve);
  const client = {
    from: (table: string) => {
      calls.push(['from', [table]]);
      return builder;
    },
    rpc: (fn: string, args: unknown) => {
      calls.push(['rpc', [fn, args]]);
      return Promise.resolve(result);
    },
  };
  return { client: client as unknown as AdminSupabaseClient, calls };
}

const exerciseRow = {
  id: 'push-up',
  name_en: 'Push-up',
  name_ur: 'پُش اپ',
  tip_en: 'Keep a straight line.',
  tip_ur: '',
  primary_muscles: ['chest'],
  secondary_muscles: ['triceps'],
  equipment: 'none',
  category: 'strength',
  pattern: 'pushHorizontal',
  kit: [],
  places: ['home', 'gym'],
  level: 'beginner',
  set_kind: 'reps',
  steps_en: ['Hands under shoulders.', 'Lower your chest, then push up.'],
  steps_ur: [],
  mistakes: [{ title_en: 'Hips sag', title_ur: '', fix_en: 'Squeeze your glutes.', fix_ur: '' }],
  family: 'push-up',
  motion_id: null,
  is_published: true,
};

describe('Supabase repositories', () => {
  it('pages users through admin_list_users with an offset', async () => {
    const { client, calls } = fakeClient({ data: [], error: null });
    const page = await createSupabaseUsersRepository(client).list({
      search: 'a',
      page: 2,
      pageSize: 25,
    });
    expect(page).toEqual({ users: [], total: 0 });
    expect(calls).toContainEqual([
      'rpc',
      ['admin_list_users', { search: 'a', page_size: 25, page_offset: 50 }],
    ]);
  });

  it('sends user actions to the admin functions', async () => {
    const { client, calls } = fakeClient({ data: null, error: null });
    const users = createSupabaseUsersRepository(client);
    await users.setSuspended('u1', true, 'spam');
    await users.setAdmin('u1', false);
    await users.remove('u1');
    expect(calls.map(([, args]) => args[0])).toEqual([
      'admin_set_suspended',
      'admin_set_staff',
      'admin_delete_user',
    ]);
  });

  it('turns a refusal into an AppError', async () => {
    const { client } = fakeClient({ data: null, error: { message: 'admin only', code: '42501' } });
    await expect(createSupabaseUsersRepository(client).remove('u1')).rejects.toMatchObject({
      code: 'auth',
      messageKey: 'errors.forbidden',
    });
    await expect(createSupabaseStatsRepository(client).dashboard(0, 14)).rejects.toMatchObject({
      code: 'auth',
    });
    await expect(createSupabaseExercisesRepository(client).list()).rejects.toMatchObject({
      code: 'auth',
    });
    await expect(createSupabaseChallengesRepository(client).remove('c1')).rejects.toMatchObject({
      code: 'auth',
    });
  });

  it('reads and writes exercises as rows', async () => {
    const { client, calls } = fakeClient({ data: exerciseRow, error: null });
    const repo = createSupabaseExercisesRepository(client);
    expect(await repo.update(makeExercise())).toEqual(
      makeExercise({ name: { en: 'Push-up', ur: 'پُش اپ' } }),
    );
    expect(calls).toContainEqual(['eq', ['id', 'push-up']]);
    await repo.create(makeExercise());
    await repo.remove('push-up');
    expect(calls.filter(([m]) => m === 'from').length).toBe(3);
  });

  it('reads challenges and stats', async () => {
    const challengeRow = {
      id: makeChallenge().id,
      title_en: 'December 12',
      title_ur: '',
      description_en: 'Twelve workouts this month.',
      description_ur: '',
      metric: 'workouts',
      target: 12,
      starts_on: '2026-12-01',
      ends_on: '2026-12-31',
      is_published: true,
    };
    const list = fakeClient({ data: [challengeRow], error: null });
    expect(await createSupabaseChallengesRepository(list.client).list()).toEqual([makeChallenge()]);
    const one = fakeClient({ data: challengeRow, error: null });
    const repo = createSupabaseChallengesRepository(one.client);
    await repo.create(makeChallenge());
    await repo.update(makeChallenge());

    const audit = fakeClient({ data: [], error: null });
    expect(await createSupabaseStatsRepository(audit.client).recentActivity(5)).toEqual([]);
    expect(audit.calls).toContainEqual(['limit', [5]]);
  });
});
