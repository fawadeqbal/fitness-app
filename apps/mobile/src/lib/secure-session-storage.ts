import * as SecureStore from 'expo-secure-store';

/**
 * Auth tokens live only in the OS keychain/keystore (rulebook), never AsyncStorage.
 * SecureStore values are limited to about 2 KB and a Supabase session is larger, so values
 * are split into chunks under `<key>.<n>` with a chunk count under `<key>`.
 */
export interface AsyncKeyStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export const CHUNK_SIZE = 1800;

export interface SecureStoreLike {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

const chunkKey = (key: string, index: number) => `${key}.${index}`;

export function createChunkedSecureStorage(store: SecureStoreLike = SecureStore): AsyncKeyStore {
  const removeChunks = async (key: string) => {
    const count = Number((await store.getItemAsync(key)) ?? 0);
    for (let index = 0; index < count; index += 1)
      await store.deleteItemAsync(chunkKey(key, index));
    await store.deleteItemAsync(key);
  };

  return {
    async getItem(key) {
      const countText = await store.getItemAsync(key);
      if (countText === null) return null;
      const parts: string[] = [];
      for (let index = 0; index < Number(countText); index += 1) {
        const part = await store.getItemAsync(chunkKey(key, index));
        if (part === null) return null;
        parts.push(part);
      }
      return parts.join('');
    },
    async setItem(key, value) {
      await removeChunks(key);
      const count = Math.max(1, Math.ceil(value.length / CHUNK_SIZE));
      for (let index = 0; index < count; index += 1) {
        await store.setItemAsync(
          chunkKey(key, index),
          value.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
        );
      }
      await store.setItemAsync(key, String(count));
    },
    removeItem: removeChunks,
  };
}
