import type { Locale } from '@fitness/i18n';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface LocaleStore {
  /** null until the admin picks one: then the browser language decides. */
  locale: Locale | null;
  setLocale: (locale: Locale) => void;
}

export const useLocaleStore = create<LocaleStore>()(
  persist((set) => ({ locale: null, setLocale: (locale) => set({ locale }) }), {
    name: 'pulse-admin-locale',
    storage: createJSONStorage(() => localStorage),
  }),
);
