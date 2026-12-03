import { useNavigationColors } from '@fitness/ui';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useSession } from '@/features/auth';

/** Signed-in screens behind the guard; sign-in in front of it. */
export function RootNavigator() {
  const session = useSession();
  const { t } = useTranslation();
  const colors = useNavigationColors();
  if (session.status === 'loading') return null;
  // Secondary screens show a native header with a back button and a title.
  const withHeader = (title: string) => ({
    headerShown: true,
    title,
    headerTintColor: colors.active,
    headerStyle: { backgroundColor: colors.background },
  });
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
        <Stack.Screen name="eat/log" options={withHeader(t('eat.log.title'))} />
        <Stack.Screen name="eat/goals" options={withHeader(t('eat.goals.title'))} />
        <Stack.Screen name="progress/weight" options={withHeader(t('progress.weight.log'))} />
        <Stack.Screen name="exercise/[exerciseId]" options={withHeader(t('library.title'))} />
        <Stack.Screen name="challenges" options={withHeader(t('motivation.challenges.title'))} />
        <Stack.Screen name="reminders" options={withHeader(t('motivation.reminders.title'))} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
