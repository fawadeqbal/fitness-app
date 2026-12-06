import { followReduceMotion, primeReduceMotion } from '@fitness/ui';

import { LaunchSplash, RootNavigator } from '@/features/shell';
import { holdNativeSplash } from '@/lib/splash-screen';
import { AppProviders } from '@/providers/app-providers';
import { useAppFonts } from '@/providers/fonts';

// Keep the native splash up until the in-app splash has drawn the same picture.
holdNativeSplash();
// Decorative motion (rings, bars, confetti) waits on the Reduce Motion setting: read it while fonts load.
void primeReduceMotion();
followReduceMotion();

export default function RootLayout() {
  const isReady = useAppFonts();
  if (!isReady) return null;
  return (
    <AppProviders>
      <RootNavigator />
      <LaunchSplash />
    </AppProviders>
  );
}
