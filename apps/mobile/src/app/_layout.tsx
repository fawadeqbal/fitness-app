import { followReduceMotion, primeReduceMotion } from '@fitness/ui';

import { LaunchSplash, RootNavigator } from '@/features/shell';
import { restoreAppearance } from '@/lib/appearance-preference';
import { initCrashReporting, withCrashReporting } from '@/lib/crash-reporting';
import { holdNativeSplash } from '@/lib/splash-screen';
import { AppProviders } from '@/providers/app-providers';
import { useAppFonts } from '@/providers/fonts';

// Crash reports first, so a failure during start-up is caught too (off without a DSN).
initCrashReporting();
// The person's light or dark choice, before anything draws.
restoreAppearance();
// Keep the native splash up until the in-app splash has drawn the same picture.
holdNativeSplash();
// Decorative motion (rings, bars, confetti) waits on the Reduce Motion setting: read it while fonts load.
void primeReduceMotion();
followReduceMotion();

// A screen that throws while drawing shows a kind retry screen instead of a blank app.
export { CrashScreen as ErrorBoundary } from '@/features/shell';

function RootLayout() {
  const isReady = useAppFonts();
  if (!isReady) return null;
  return (
    <AppProviders>
      <RootNavigator />
      <LaunchSplash />
    </AppProviders>
  );
}

export default withCrashReporting(RootLayout);
