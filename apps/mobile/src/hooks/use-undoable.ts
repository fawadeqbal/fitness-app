import { useUndoToast } from '@/features/workout-player';

/**
 * Wraps a log or delete with the 5-second Undo toast (rulebook: undo for logs and deletes).
 * `undo` reverses exactly what `run` did.
 */
export function useUndoable() {
  const { toast, show, clear } = useUndoToast();
  const run = (message: string, action: () => void, undo: () => void) => {
    action();
    show({
      message,
      onUndo: () => {
        undo();
        clear();
      },
    });
  };
  return { toast, run, clear };
}
