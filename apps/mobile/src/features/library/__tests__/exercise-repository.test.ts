import { createMemoryStore } from '@/lib/key-value-store';

import rows from '../api/exercise-catalogue.json';
import { createCachedExerciseRepository } from '../api/exercise-repository';

const bundled = [{ id: 'bundled-only' }] as never;
const published = rows.slice(0, 3);

describe('cached exercise repository', () => {
  it('reads published rows, keeps a copy, and falls back to it offline', async () => {
    const store = createMemoryStore();
    const source = jest
      .fn()
      .mockResolvedValueOnce(published)
      .mockRejectedValueOnce(new Error('offline'));
    const repo = createCachedExerciseRepository({ source, store, bundled });
    expect((await repo.list()).map((e) => e.id)).toEqual(published.map((row) => row.id));
    expect((await repo.list()).map((e) => e.id)).toEqual(published.map((row) => row.id));
    expect(await repo.getById('missing')).toBeNull();
  });

  it('uses the bundled library before the first download, and when nothing parses', async () => {
    const store = createMemoryStore();
    const failing = createCachedExerciseRepository({
      source: () => Promise.reject(new Error('offline')),
      store,
      bundled,
    });
    expect(await failing.list()).toBe(bundled);
    const junk = createCachedExerciseRepository({
      source: async () => [{ id: 'Bad Row' }],
      store,
      bundled,
    });
    expect(await junk.list()).toBe(bundled);
  });

  it('skips rows a newer schema added, and ignores a corrupt cache', async () => {
    const store = createMemoryStore();
    store.set('exercise-library-rows', '{not json');
    const repo = createCachedExerciseRepository({
      source: async () => [...published, { ...published[0], id: 'future', category: 'dance' }],
      store,
      bundled,
    });
    expect((await repo.list()).map((e) => e.id)).not.toContain('future');
    const offline = createCachedExerciseRepository({
      source: () => Promise.reject(new Error('offline')),
      store: (() => {
        const corrupt = createMemoryStore();
        corrupt.set('exercise-library-rows', '{"not":"a list"}');
        return corrupt;
      })(),
      bundled,
    });
    expect(await offline.list()).toBe(bundled);
  });

  it('is the bundled library in prototype mode', async () => {
    const repo = createCachedExerciseRepository({
      source: null,
      store: createMemoryStore(),
      bundled,
    });
    expect(await repo.list()).toBe(bundled);
  });
});
