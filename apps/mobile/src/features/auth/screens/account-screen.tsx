import { Button, Card, ListRow, Screen, Stack, Text } from '@fitness/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuthRepository } from '../hooks/auth-context';
import { useSession, useSignOut } from '../hooks/use-auth';

export function AccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const session = useSession();
  const signOut = useSignOut();
  const { requiresSignIn } = useAuthRepository();
  const email = session.status === 'signed_in' ? session.user.email : null;

  return (
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('account.title')}
      </Text>
      <Card>
        <Stack gap="xs">
          <Text variant="label" tone="secondary">
            {t('account.signedInAs')}
          </Text>
          <Text variant="bodyStrong">{email ?? t('account.deviceOnly')}</Text>
        </Stack>
      </Card>
      <Stack gap="sm">
        <ListRow
          icon="reminder"
          title={t('account.reminders')}
          onPress={() => router.push('/reminders')}
        />
        <ListRow icon="goal" title={t('account.goals')} onPress={() => router.push('/eat/goals')} />
      </Stack>
      {requiresSignIn ? (
        <>
          <Text variant="body" tone="secondary">
            {t('account.signOutNote')}
          </Text>
          {signOut.error ? (
            <Text variant="body" tone="danger" accessibilityRole="alert">
              {t(signOut.error.messageKey as 'errors.unknown')}
            </Text>
          ) : null}
          <Button
            label={t('account.signOut')}
            variant="secondary"
            size="lg"
            isLoading={signOut.isPending}
            onPress={() => signOut.mutate()}
          />
        </>
      ) : null}
    </Screen>
  );
}
