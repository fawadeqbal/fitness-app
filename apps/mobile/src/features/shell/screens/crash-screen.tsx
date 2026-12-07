import { ErrorState, Screen } from '@fitness/ui';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { initI18n } from '@/lib/i18n';
import { reportError } from '@/lib/report-error';

interface CrashScreenProps {
  error: Error;
  retry: () => Promise<void>;
}

/**
 * Shown when a screen throws while drawing, instead of a blank white app. Reports the crash once
 * and offers a retry. It can sit outside the app providers, so it starts i18n itself.
 */
export function CrashScreen({ error, retry }: CrashScreenProps) {
  const { t } = useTranslation(undefined, { i18n: initI18n() });
  useEffect(() => reportError(error), [error]);
  return (
    <Screen layout="focused">
      <ErrorState
        message={t('errors.crashed')}
        retryLabel={t('common.retry')}
        onRetry={() => void retry()}
      />
    </Screen>
  );
}
