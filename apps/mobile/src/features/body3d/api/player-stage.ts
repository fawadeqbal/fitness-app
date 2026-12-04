/**
 * Only one live 3D player at a time: the newest screen that shows the body owns it, and every
 * other body shows the 2D map until it is in front again. One WebView, one GPU context.
 */
export interface PlayerStage {
  getOwner(): string | null;
  subscribe(listener: () => void): () => void;
  claim(slotId: string): void;
  release(slotId: string): void;
}

export function createPlayerStage(): PlayerStage {
  const listeners = new Set<() => void>();
  // Claims stack up, so closing a screen hands the player back to the one beneath it.
  let claims: string[] = [];
  const notify = () => listeners.forEach((listener) => listener());
  return {
    getOwner: () => claims.at(-1) ?? null,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    claim(slotId) {
      claims = [...claims.filter((id) => id !== slotId), slotId];
      notify();
    },
    release(slotId) {
      if (!claims.includes(slotId)) return;
      claims = claims.filter((id) => id !== slotId);
      notify();
    },
  };
}
