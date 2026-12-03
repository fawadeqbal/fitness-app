import { Button, Card, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useAuthRepository, useSignOut } from '@/features/auth';

/** Who is signed in, and sign out (only when there is an account to sign out of). */
export function AccountSection({ email }: { email: string | null }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const { requiresSignIn } = useAuthRepository();
  return (
    <Card>
      <Stack gap="sm">
        <Text variant="label" tone="tertiary">
          {t('account.signedInAs')}
        </Text>
        <Text variant="bodyStrong" numberOfLines={1}>
          {email ?? t('account.deviceOnly')}
        </Text>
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
      </Stack>
    </Card>
  );
}
