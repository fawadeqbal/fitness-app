import { Screen } from '@fitness/ui';
import { useState } from 'react';

import { CodeStep } from '../components/code-step';
import { EmailStep } from '../components/email-step';

type Step = { kind: 'email' } | { kind: 'code'; email: string };

/** Email one-time code sign-in: email -> 6-digit code. No passwords to forget. */
export function SignInScreen() {
  const [step, setStep] = useState<Step>({ kind: 'email' });
  return (
    <Screen>
      {step.kind === 'email' ? (
        <EmailStep onSent={(email) => setStep({ kind: 'code', email })} />
      ) : (
        <CodeStep email={step.email} onChangeEmail={() => setStep({ kind: 'email' })} />
      )}
    </Screen>
  );
}
