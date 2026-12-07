import { createMMKV } from 'react-native-mmkv';

/** Synchronous key-value storage. MMKV in the app, a Map in tests (adapter pattern). */
export interface KeyValueStore {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  remove(key: string): void;
  /** Erases every key (account deletion). */
  clear(): void;
}

/** Non-secret app data only. Tokens go in expo-secure-store (rulebook). */
export function createDeviceStore(id: string): KeyValueStore {
  const mmkv = createMMKV({ id });
  return {
    getString: (key) => mmkv.getString(key),
    set: (key, value) => mmkv.set(key, value),
    remove: (key) => {
      mmkv.remove(key);
    },
    clear: () => mmkv.clearAll(),
  };
}

export function createMemoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getString: (key) => map.get(key),
    set: (key, value) => {
      map.set(key, value);
    },
    remove: (key) => {
      map.delete(key);
    },
    clear: () => map.clear(),
  };
}
