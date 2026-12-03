import {
  Avatar,
  Button,
  Card,
  ListGroup,
  ListRow,
  Screen,
  SectionHeader,
  Stack,
  Text,
} from '@fitness/ui';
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
    <Screen title={t('account.title')} onBack={router.back} backLabel={t('common.back')}>
      <Card>
        <Stack direction="row" gap="md" align="center">
          <Avatar name={email ?? t('account.deviceOnly')} size="lg" hasRing />
          <Stack gap="xxs" grow>
            <Text variant="label" tone="tertiary">
              {t('account.signedInAs')}
            </Text>
            <Text variant="bodyStrong" numberOfLines={1}>
              {email ?? t('account.deviceOnly')}
            </Text>
          </Stack>
        </Stack>
      </Card>
      <Stack gap="xs">
        <SectionHeader title={t('account.settings')} />
        <ListGroup>
          <ListRow
            isFlat
            icon="reminder"
            title={t('account.reminders')}
            onPress={() => router.push('/reminders')}
          />
          <ListRow
            isFlat
            icon="goal"
            title={t('account.goals')}
            onPress={() => router.push('/eat/goals')}
          />
        </ListGroup>
      </Stack>
      {requiresSignIn ? (
        <>
          <Text variant="label" tone="tertiary">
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
            leadingIcon="logout"
            isLoading={signOut.isPending}
            onPress={() => signOut.mutate()}
          />
        </>
      ) : null}
    </Screen>
  );
}
