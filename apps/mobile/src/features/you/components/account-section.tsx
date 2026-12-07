import { Button, ListGroup, ListRow, SectionHeader, Stack, Text } from '@fitness/ui';
import { useTranslation } from 'react-i18next';

import { useAuthRepository, useSignOut } from '@/features/auth';

interface AccountSectionProps {
  email: string | null;
  isGuest: boolean;
  isOnline: boolean;
  onDelete: () => void;
}

/**
 * Account, last on You: who is signed in, sign out, then delete set apart below it. A guest has
 * no email to sign back in with, so they get no sign-out that would lose their progress. Signing
 * out and deleting need the server, so offline they stay visible but disabled, saying why.
 */
export function AccountSection({ email, isGuest, isOnline, onDelete }: AccountSectionProps) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const { requiresSignIn } = useAuthRepository();
  const canSignOut = requiresSignIn && !isGuest;
  return (
    <Stack gap="xs">
      <SectionHeader title={t('account.title')} />
      <ListGroup>
        <Stack gap="md" padding="lg">
          <Stack gap="xxs">
            <Text variant="label" tone="tertiary">
              {t('account.signedInAs')}
            </Text>
            <Text variant="bodyStrong" numberOfLines={1}>
              {isGuest ? t('account.guest') : (email ?? t('account.deviceOnly'))}
            </Text>
            {isGuest || canSignOut ? (
              <Text variant="label" tone="tertiary">
                {isGuest ? t('account.guestNote') : t('account.signOutNote')}
              </Text>
            ) : null}
          </Stack>
          {signOut.error ? (
            <Text variant="body" tone="danger" accessibilityRole="alert">
              {t(signOut.error.messageKey as 'errors.unknown')}
            </Text>
          ) : null}
          {canSignOut ? (
            <Button
              label={isOnline ? t('account.signOut') : t('account.signOutOffline')}
              variant="secondary"
              leadingIcon={isOnline ? 'logout' : 'offline'}
              isLoading={signOut.isPending}
              isDisabled={!isOnline}
              onPress={() => signOut.mutate()}
            />
          ) : null}
        </Stack>
        {requiresSignIn ? (
          <ListRow
            isFlat
            isDestructive
            icon="delete"
            iconBadge="danger"
            title={t('you.delete')}
            subtitle={isOnline ? t('you.deleteSubtitle') : t('you.needsInternet')}
            {...(isOnline ? { onPress: onDelete } : {})}
          />
        ) : null}
      </ListGroup>
    </Stack>
  );
}
