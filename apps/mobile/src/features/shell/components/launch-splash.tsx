import { SPLASH_SLOW_AFTER_MS, type SplashStatus } from '@fitness/core';
import { SplashStage, type SplashPhase } from '@fitness/ui';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useReduceMotionEnabled } from '@/lib/accessibility';
import { hideNativeSplash } from '@/lib/splash-screen';

import { useSplashStore } from '../store/splash-store';

const PHASE: Record<Exclude<SplashStatus, 'done'>, SplashPhase> = {
  native: 'still',
  intro: 'intro',
  waiting: 'waiting',
  slow: 'waiting',
  exiting: 'exiting',
};

/**
 * Drives the launch splash machine and draws it over the app. The machine and its diagram live
 * in packages/core (splash-machine.ts) and docs/SPLASH_SCREEN.md.
 */
export function LaunchSplash() {
  const { t } = useTranslation();
  const status = useSplashStore((store) => store.splash.status);
  const send = useSplashStore((store) => store.send);
  const isReduceMotion = useReduceMotionEnabled();

  useEffect(() => {
    if (status !== 'waiting') return undefined;
    const timer = setTimeout(() => send({ type: 'TIMED_OUT' }), SPLASH_SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [status, send]);

  if (status === 'done') return null;
  return (
    <SplashStage
      phase={PHASE[status]}
      logoLabel={t('splash.logoLabel')}
      message={status === 'slow' ? t('splash.stillLoading') : null}
      isReduceMotion={isReduceMotion}
      onFirstFrame={() => {
        if (status === 'native')
          void hideNativeSplash().then(() => send({ type: 'NATIVE_HIDDEN' }));
      }}
      onIntroDone={() => send({ type: 'INTRO_DONE' })}
      onExitDone={() => send({ type: 'EXIT_DONE' })}
    />
  );
}
