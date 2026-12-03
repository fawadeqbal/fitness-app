import { useNavigationColors } from '@fitness/ui';
import { Stack } from 'expo-router';

import { useSession } from '@/features/auth';

/** Signed-in screens behind the guard; sign-in in front of it. */
export function RootNavigator() {
  const session = useSession();
  const colors = useNavigationColors();
  if (session.status === 'loading') return null;
  const isSignedIn = session.status === 'signed_in';
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
    >
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="workout/[planId]"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        <Stack.Screen name="workout/finish" options={{ gestureEnabled: false }} />
        <Stack.Screen name="account" options={{ presentation: 'modal' }} />
        <Stack.Screen name="eat/log" />
        <Stack.Screen name="eat/goals" />
        <Stack.Screen name="progress/weight" />
        <Stack.Screen name="exercise/[exerciseId]" />
        <Stack.Screen name="challenges" />
        <Stack.Screen name="reminders" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
