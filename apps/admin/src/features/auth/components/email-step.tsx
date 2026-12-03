import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { asMessageKey } from '@/lib/i18n';
import { Button, FormStack, TextField } from '@/ui';

import { useSendCode } from '../hooks/use-auth';
import { emailFormSchema, type EmailForm } from '../schemas';
import { FormError } from './centered-card';

export function EmailStep({ onSent }: { onSent: (email: string) => void }) {
  const { t } = useTranslation();
  const sendCode = useSendCode();
  const { register, handleSubmit, formState } = useForm<EmailForm>({
    resolver: zodResolver(emailFormSchema),
    defaultValues: { email: '' },
  });
  const submit = handleSubmit(({ email }) =>
    sendCode.mutate(email, { onSuccess: () => onSent(email) }),
  );
  const fieldError = formState.errors.email?.message;

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <FormStack>
        <TextField
          label={t('signIn.email')}
          type="email"
          autoComplete="email"
          error={fieldError ? t(asMessageKey(fieldError)) : undefined}
          {...register('email')}
        />
        {sendCode.error ? (
          <FormError>{t(asMessageKey(sendCode.error.messageKey))}</FormError>
        ) : null}
        <Button type="submit" variant="primary" disabled={sendCode.isPending}>
          {sendCode.isPending ? t('signIn.sending') : t('signIn.sendCode')}
        </Button>
      </FormStack>
    </form>
  );
}
