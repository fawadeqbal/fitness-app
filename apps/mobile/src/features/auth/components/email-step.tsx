import { zodResolver } from '@hookform/resolvers/zod';
import { Button, CoachMark, Stack, Text, TextField } from '@fitness/ui';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { OfflineNotice } from '@/features/offline';
import { useIsOnline } from '@/lib/query-network';

import { useSendCode } from '../hooks/use-auth';
import { emailFormSchema, type EmailForm } from '../schemas';

interface EmailStepProps {
  onSent: (email: string) => void;
  /** Back to starting without an email. */
  onBack: () => void;
}

export function EmailStep({ onSent, onBack }: EmailStepProps) {
  const { t } = useTranslation();
  const isOnline = useIsOnline();
  const sendCode = useSendCode();
  const { control, handleSubmit } = useForm<EmailForm>({
    resolver: zodResolver(emailFormSchema),
    defaultValues: { email: '' },
  });
  const submit = handleSubmit(({ email }) =>
    sendCode.mutate(email, { onSuccess: () => onSent(email) }),
  );

  return (
    <Stack gap="lg">
      <Stack gap="sm" align="center">
        <CoachMark size="xl" />
        <Text variant="display" align="center" accessibilityRole="header">
          {t('auth.title')}
        </Text>
        <Text variant="bodyLarge" tone="secondary" align="center">
          {t('auth.emailBody')}
        </Text>
      </Stack>
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label={t('auth.emailLabel')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={
              fieldState.error?.message
                ? t(fieldState.error.message as 'auth.errors.invalidEmail')
                : undefined
            }
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      {sendCode.error ? (
        <Text variant="body" tone="danger" accessibilityRole="alert">
          {t(sendCode.error.messageKey as 'errors.unknown')}
        </Text>
      ) : null}
      <OfflineNotice message={t('offline.signIn')} />
      <Button
        label={t('auth.sendCode')}
        size="lg"
        isLoading={sendCode.isPending}
        isDisabled={!isOnline}
        onPress={() => void submit()}
      />
      <Button label={t('auth.backToStart')} variant="ghost" onPress={onBack} />
    </Stack>
  );
}
