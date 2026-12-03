import { Stack } from 'expo-router';

import { useSession } from '@/features/auth';
import { AppProviders } from '@/providers/app-providers';
import { useAppFonts } from '@/providers/fonts';

export default function RootLayout() {
  const isReady = useAppFonts();
  if (!isReady) return null;
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  const session = useSession();
  if (session.status === 'loading') return null;
  const isSignedIn = session.status === 'signed_in';
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="workout/[planId]"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        <Stack.Screen name="workout/finish" options={{ gestureEnabled: false }} />
        <Stack.Screen name="account" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
