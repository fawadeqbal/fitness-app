import * as SplashScreen from 'expo-splash-screen';

/**
 * Adapter for expo-splash-screen. The native splash stays up until the in-app splash has drawn
 * its first frame (same picture), so the launch never flashes a blank screen.
 */
export function holdNativeSplash(): void {
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);
}

export function hideNativeSplash(): Promise<void> {
  return SplashScreen.hideAsync().catch(() => undefined);
}
