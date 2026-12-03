import { useCallback, useEffect, useRef, useState } from 'react';

/** Rulebook: every log and delete offers Undo for 5 seconds. */
export const UNDO_WINDOW_MS = 5000;

export interface UndoToastState {
  message: string;
  onUndo: () => void;
}

export function useUndoToast() {
  const [toast, setToast] = useState<UndoToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
  }, []);

  const show = useCallback(
    (next: UndoToastState) => {
      clear();
      setToast(next);
      timer.current = setTimeout(() => setToast(null), UNDO_WINDOW_MS);
    },
    [clear],
  );

  useEffect(() => clear, [clear]);

  return { toast, show, clear };
}
