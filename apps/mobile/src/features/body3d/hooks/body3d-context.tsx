import {
  createContext,
  useContext,
  useEffect,
  useId,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import type { BodyModelLoader, BodyModelState } from '../api/body-model-loader';
import type { PlayerStage } from '../api/player-stage';

export interface Body3DServices {
  loader: BodyModelLoader;
  stage: PlayerStage;
}

const Body3DContext = createContext<Body3DServices | null>(null);

export function Body3DProvider({
  value,
  children,
}: {
  value: Body3DServices;
  children: ReactNode;
}) {
  return <Body3DContext.Provider value={value}>{children}</Body3DContext.Provider>;
}

function useBody3DServices(): Body3DServices {
  const services = useContext(Body3DContext);
  if (!services) throw new Error('Body3DProvider is missing');
  return services;
}

/** The shared model's download state; asks for the download the first time a body is shown. */
export function useBodyModel(): BodyModelState {
  const { loader } = useBody3DServices();
  const state = useSyncExternalStore(loader.subscribe, loader.getState);
  useEffect(() => loader.ensure(), [loader]);
  return state;
}

/** Whether this body owns the one live player. A body claims it while its screen is in front. */
export function usePlayerSlot(isActive: boolean): boolean {
  const { stage } = useBody3DServices();
  const slotId = useId();
  useEffect(() => {
    if (!isActive) return undefined;
    stage.claim(slotId);
    return () => stage.release(slotId);
  }, [isActive, slotId, stage]);
  return useSyncExternalStore(stage.subscribe, stage.getOwner) === slotId;
}

export function useRetryBodyModel(): () => void {
  const { loader } = useBody3DServices();
  return loader.ensure;
}
