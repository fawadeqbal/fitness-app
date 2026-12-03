import { create } from 'zustand';

/** UI state only: whether the device has signal. Updated by the sync engine. */
interface ConnectivityState {
  isOnline: boolean;
  setOnline: (isOnline: boolean) => void;
}

export const useConnectivityStore = create<ConnectivityState>((set) => ({
  isOnline: true,
  setOnline: (isOnline) => set({ isOnline }),
}));
