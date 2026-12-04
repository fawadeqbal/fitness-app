import { useIsFocused } from 'expo-router';

/** Whether the screen this component is on is the one in front (adapter over the router). */
export function useScreenFocused(): boolean {
  return useIsFocused();
}
