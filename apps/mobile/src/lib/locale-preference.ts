import { isRtl, type Locale } from '@fitness/i18n';
import { I18nManager } from 'react-native';

import { createDeviceStore, type KeyValueStore } from './key-value-store';

const KEY = 'locale';
let store: KeyValueStore | null = null;
const settings = () => (store ??= createDeviceStore('app-settings'));

/** The language the person picked in the app, if any (it beats the device language). */
export const savedLocale = (): Locale | undefined => {
  const value = settings().getString(KEY);
  return value === 'en' || value === 'ur' ? value : undefined;
};

/**
 * Remembers the language. Text switches at once; the layout direction (RTL for Urdu) follows on
 * the next launch, because React Native fixes it at start-up.
 */
export const saveLocale = (locale: Locale): void => {
  settings().set(KEY, locale);
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(isRtl(locale));
};
