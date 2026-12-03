import { Stack } from 'expo-router';

import { AppProviders } from '@/providers/app-providers';
import { useAppFonts } from '@/providers/fonts';

export default function RootLayout() {
  const isReady = useAppFonts();
  if (!isReady) return null;
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="workout/[planId]"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        <Stack.Screen name="workout/finish" options={{ gestureEnabled: false }} />
      </Stack>
    </AppProviders>
  );
}
