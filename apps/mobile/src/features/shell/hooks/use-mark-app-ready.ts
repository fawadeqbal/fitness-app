import { useEffect } from 'react';

import { useSplashStore } from '../store/splash-store';

/** Called by the first real screen tree: the splash may leave once its intro has played. */
export function useMarkAppReady(): void {
  const send = useSplashStore((store) => store.send);
  useEffect(() => send({ type: 'APP_READY' }), [send]);
}
