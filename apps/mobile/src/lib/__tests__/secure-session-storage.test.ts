import {
  CHUNK_SIZE,
  createChunkedSecureStorage,
  type SecureStoreLike,
} from '../secure-session-storage';

function memoryStore(): SecureStoreLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItemAsync: async (key) => data.get(key) ?? null,
    setItemAsync: async (key, value) => {
      data.set(key, value);
    },
    deleteItemAsync: async (key) => {
      data.delete(key);
    },
  };
}

describe('chunked secure session storage', () => {
  it('splits a large session into chunks and joins it back', async () => {
    const store = memoryStore();
    const storage = createChunkedSecureStorage(store);
    const session = 'x'.repeat(CHUNK_SIZE * 2 + 10);
    await storage.setItem('sb-session', session);
    expect(store.data.get('sb-session')).toBe('3');
    expect(await storage.getItem('sb-session')).toBe(session);
  });

  it('drops old chunks when a shorter value replaces a longer one', async () => {
    const store = memoryStore();
    const storage = createChunkedSecureStorage(store);
    await storage.setItem('k', 'y'.repeat(CHUNK_SIZE * 3));
    await storage.setItem('k', 'short');
    expect([...store.data.keys()].sort()).toEqual(['k', 'k.0']);
    expect(await storage.getItem('k')).toBe('short');
  });

  it('returns null when nothing is stored or a chunk is missing, and removes everything', async () => {
    const store = memoryStore();
    const storage = createChunkedSecureStorage(store);
    expect(await storage.getItem('k')).toBeNull();
    await storage.setItem('k', 'z'.repeat(CHUNK_SIZE + 1));
    store.data.delete('k.1');
    expect(await storage.getItem('k')).toBeNull();
    await storage.removeItem('k');
    expect(store.data.size).toBe(0);
  });

  it('stores an empty string as one empty chunk', async () => {
    const storage = createChunkedSecureStorage(memoryStore());
    await storage.setItem('k', '');
    expect(await storage.getItem('k')).toBe('');
  });
});
