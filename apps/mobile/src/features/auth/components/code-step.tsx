import { zodResolver } from '@hookform/resolvers/zod';
import { Button, IconBadge, Stack, Text, TextField } from '@fitness/ui';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { OfflineNotice } from '@/features/offline';
import { useIsOnline } from '@/lib/query-network';

import { useSendCode, useVerifyCode } from '../hooks/use-auth';
import { codeFormSchema, OTP_LENGTH, type CodeForm } from '../schemas';

interface CodeStepProps {
  email: string;
  onChangeEmail: () => void;
}

export function CodeStep({ email, onChangeEmail }: CodeStepProps) {
  const { t } = useTranslation();
  const isOnline = useIsOnline();
  const verify = useVerifyCode();
  const resend = useSendCode();
  const { control, handleSubmit } = useForm<CodeForm>({
    resolver: zodResolver(codeFormSchema),
    defaultValues: { code: '' },
  });
  const submit = handleSubmit(({ code }) => verify.mutate({ email, code }));
  const failure = verify.error ?? resend.error;

  return (
    <Stack gap="lg">
      <Stack gap="sm" align="center">
        <IconBadge icon="mail" tone="brand" size="xl" isFilled />
        <Text variant="display" align="center" accessibilityRole="header">
          {t('auth.codeTitle')}
        </Text>
        <Text variant="bodyLarge" tone="secondary" align="center">
          {t('auth.codeBody', { email })}
        </Text>
      </Stack>
      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <TextField
            label={t('auth.codeLabel')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={
              fieldState.error?.message
                ? t(fieldState.error.message as 'auth.errors.invalidCode')
                : undefined
            }
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={OTP_LENGTH}
            isCode
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      {failure ? (
        <Text variant="body" tone="danger" accessibilityRole="alert">
          {t(verify.error ? 'auth.errors.wrongCode' : (failure.messageKey as 'errors.unknown'))}
        </Text>
      ) : null}
      {resend.isSuccess ? (
        <Text variant="body" tone="success" accessibilityLiveRegion="polite">
          {t('auth.codeResent')}
        </Text>
      ) : null}
      <OfflineNotice message={t('offline.signIn')} />
      <Button
        label={t('auth.verify')}
        size="lg"
        isLoading={verify.isPending}
        isDisabled={!isOnline}
        onPress={() => void submit()}
      />
      <Stack direction="row" gap="sm" justify="center" wrap>
        <Button
          label={t('auth.resend')}
          variant="ghost"
          isLoading={resend.isPending}
          isDisabled={!isOnline}
          onPress={() => resend.mutate(email)}
        />
        <Button label={t('auth.changeEmail')} variant="ghost" onPress={onChangeEmail} />
      </Stack>
    </Stack>
  );
}
