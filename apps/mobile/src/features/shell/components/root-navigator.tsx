import { useNavigationColors } from '@fitness/ui';
import { Stack } from 'expo-router';

import { useSession } from '@/features/auth';
import { useTrainingProfile } from '@/features/plan';

import { useMarkAppReady } from '../hooks/use-mark-app-ready';

/**
 * Sign-in in front of everything; then onboarding until the person has a plan; then the app.
 * Onboarding stays reachable afterwards to edit the plan.
 */
export function RootNavigator() {
  const session = useSession();
  if (session.status === 'loading') return null;
  return session.status === 'signed_in' ? (
    <SignedInGate />
  ) : (
    <AppStack isSignedIn={false} isOnboarded={false} />
  );
}

/** Repositories exist only once signed in, so the profile check lives below sign-in. */
function SignedInGate() {
  const profile = useTrainingProfile();
  // Wait for the profile (downloaded on a new phone) so returning people skip onboarding.
  if (profile.isPending) return null;
  return <AppStack isSignedIn isOnboarded={Boolean(profile.data)} />;
}

function AppStack({ isSignedIn, isOnboarded }: { isSignedIn: boolean; isOnboarded: boolean }) {
  const colors = useNavigationColors();
  // The first screen tree is ready: the launch splash can leave once its intro has played.
  useMarkAppReady();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      {/*
        Each guard names where to go. Without it Expo Router falls back to the first open route
        on disk, which put fresh installs on the Privacy screen instead of onboarding.
      */}
      <Stack.Protected
        guard={isSignedIn && isOnboarded}
        redirectTo={isSignedIn ? '/onboarding' : '/sign-in'}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="workout/[planId]"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        <Stack.Screen name="workout/finish" options={{ gestureEnabled: false }} />
        <Stack.Screen name="workout/preview/[planId]" />
        <Stack.Screen name="plan/index" />
        <Stack.Screen name="plan/workout/[entryId]" />
        <Stack.Screen name="plan/add/[exerciseId]" />
        <Stack.Screen name="log/index" />
        <Stack.Screen name="log/[exerciseId]" />
        <Stack.Screen name="account" />
        <Stack.Screen name="eat/log" />
        <Stack.Screen name="eat/goals" />
        <Stack.Screen name="progress/weight" />
        <Stack.Screen name="exercise/[exerciseId]" />
        <Stack.Screen
          name="exercise/view/[exerciseId]"
          options={{ presentation: 'fullScreenModal', animation: 'fade' }}
        />
        <Stack.Screen name="challenges" />
        <Stack.Screen name="reminders" />
        <Stack.Screen name="gym-kit" />
        <Stack.Screen name="your-day" />
        <Stack.Screen name="pro" />
      </Stack.Protected>
      <Stack.Protected guard={isSignedIn} redirectTo="/sign-in">
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn} redirectTo={isOnboarded ? '/' : '/onboarding'}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
