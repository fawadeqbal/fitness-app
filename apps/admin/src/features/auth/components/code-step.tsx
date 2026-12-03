import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Button, FormStack, Muted, TextField } from '@/ui';

import { useVerifyCode } from '../hooks/use-auth';
import { OTP_LENGTH, codeFormSchema, type CodeForm } from '../schemas';
import { FormError } from './centered-card';

export function CodeStep({ email, onBack }: { email: string; onBack: () => void }) {
  const { t } = useTranslation();
  const verify = useVerifyCode();
  const { register, handleSubmit, formState } = useForm<CodeForm>({
    resolver: zodResolver(codeFormSchema),
    defaultValues: { code: '' },
  });
  const submit = handleSubmit(({ code }) => verify.mutate({ email, code }));
  const fieldError = formState.errors.code?.message;

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <FormStack>
        <Muted>{t('signIn.codeHint', { email })}</Muted>
        <TextField
          label={t('signIn.code')}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          error={fieldError ? t(asMessageKey(fieldError)) : undefined}
          {...register('code')}
        />
        {verify.error ? (
          <FormError>
            {verify.error.code === 'auth'
              ? t('signIn.wrongCode')
              : t(asMessageKey(verify.error.messageKey))}
          </FormError>
        ) : null}
        <Button type="submit" variant="primary" disabled={verify.isPending}>
          {verify.isPending ? t('signIn.verifying') : t('signIn.verify')}
        </Button>
        <Button variant="ghost" onClick={onBack}>
          {t('signIn.useOtherEmail')}
        </Button>
      </FormStack>
    </form>
  );
}
