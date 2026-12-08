import { applyAppearance, isAppearance, type Appearance } from '@fitness/ui';

import { createDeviceStore, type KeyValueStore } from './key-value-store';

const KEY = 'appearance';
let store: KeyValueStore | null = null;
const settings = () => (store ??= createDeviceStore('app-settings'));

/** Light, dark or the phone's setting, as picked in You. Dark by default: the image-led look is dark first. */
export const savedAppearance = (): Appearance => {
  const value = settings().getString(KEY);
  return isAppearance(value) ? value : 'dark';
};

/** Remembers the appearance and applies it straight away. */
export const saveAppearance = (appearance: Appearance): void => {
  settings().set(KEY, appearance);
  applyAppearance(appearance);
};

/** Applies the saved appearance; call once at start-up, before the first screen draws. */
export const restoreAppearance = (): void => applyAppearance(savedAppearance());
