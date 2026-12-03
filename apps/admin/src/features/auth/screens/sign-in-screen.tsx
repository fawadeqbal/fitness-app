import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CenteredCard } from '../components/centered-card';
import { CodeStep } from '../components/code-step';
import { EmailStep } from '../components/email-step';

/** Two steps: email, then the one-time code sent to it. */
export function SignInScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState<string | null>(null);
  return (
    <CenteredCard title={t('signIn.title')} body={email ? undefined : t('signIn.subtitle')}>
      {email ? (
        <CodeStep email={email} onBack={() => setEmail(null)} />
      ) : (
        <EmailStep onSent={setEmail} />
      )}
    </CenteredCard>
  );
}
