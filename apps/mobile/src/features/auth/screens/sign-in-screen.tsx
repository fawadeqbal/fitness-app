import { Screen } from '@fitness/ui';
import { useState } from 'react';

import { CodeStep } from '../components/code-step';
import { EmailStep } from '../components/email-step';
import { StartStep } from '../components/start-step';

type Step = { kind: 'start' } | { kind: 'email' } | { kind: 'code'; email: string };

/**
 * Start straight away as a guest, or sign in with an email one-time code (email -> 6-digit
 * code). No passwords to forget.
 */
export function SignInScreen() {
  const [step, setStep] = useState<Step>({ kind: 'start' });
  return (
    <Screen>
      {step.kind === 'start' ? (
        <StartStep onUseEmail={() => setStep({ kind: 'email' })} />
      ) : step.kind === 'email' ? (
        <EmailStep
          onSent={(email) => setStep({ kind: 'code', email })}
          onBack={() => setStep({ kind: 'start' })}
        />
      ) : (
        <CodeStep email={step.email} onChangeEmail={() => setStep({ kind: 'email' })} />
      )}
    </Screen>
  );
}
