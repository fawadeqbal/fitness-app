import { toConnectOutcome, type ConnectOutcome } from '@fitness/core';
import { useState } from 'react';

import { useConnectHealth, useManageHealth } from './use-health';

/** What the connect sheet shows: what is read and why, or how the request ended. */
export type ConnectView = { step: 'consent' } | { step: 'result'; outcome: ConnectOutcome };

export interface HealthConnectFlow {
  isOpen: boolean;
  view: ConnectView;
  /** Android's own permission screen is up. */
  isAsking: boolean;
  /** Connect: always the consent sheet first, never straight to Android. */
  open: () => void;
  close: () => void;
  /** Continue, Share more and Try again: shows Android's screen, then the result. */
  ask: () => void;
  /** After two declines Android stops asking, so "Open Health Connect" goes to its settings. */
  openSettings: () => void;
}

/**
 * The one first-time connection, shared by Onboarding, Today and Progress. Call it in a parent
 * that stays on screen after access changes, so the result sheet survives the card turning into
 * data behind it.
 */
export function useHealthConnectFlow(): HealthConnectFlow {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<ConnectView>({ step: 'consent' });
  const connect = useConnectHealth();
  const manage = useManageHealth();
  return {
    isOpen,
    view,
    isAsking: connect.isPending,
    open: () => {
      setView({ step: 'consent' });
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
    ask: () =>
      connect.mutate(undefined, {
        onSuccess: (granted) => setView({ step: 'result', outcome: toConnectOutcome(granted) }),
        onError: () => setView({ step: 'result', outcome: { kind: 'couldNotOpen' } }),
      }),
    openSettings: () => {
      setIsOpen(false);
      manage();
    },
  };
}
