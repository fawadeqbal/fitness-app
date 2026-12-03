import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { create } from 'zustand';

import styles from './overlay.module.css';

/** How long a toast (and its undo) stays: long enough to read and react (WCAG 2.2.1). */
export const TOAST_DURATION_MS = 8000;

export interface Toast {
  id: number;
  message: string;
  onUndo?: (() => void) | undefined;
}

interface ToastStore {
  toasts: Toast[];
  show: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  show: (toast) =>
    set((state) => ({ toasts: [...state.toasts.slice(-2), { ...toast, id: nextId++ }] })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/** `toast('Saved')` or `toast('Deleted', undo)`. */
export const useToast = () => useToastStore((state) => state.show);

function ToastItem({ toast }: { toast: Toast }) {
  const { t } = useTranslation();
  const dismiss = useToastStore((state) => state.dismiss);
  // A timer is an external side effect, not derived state.
  useEffect(() => {
    const timer = setTimeout(() => dismiss(toast.id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [dismiss, toast.id]);
  return (
    <div className={styles.toast}>
      <span>{toast.message}</span>
      {toast.onUndo ? (
        <button
          type="button"
          className={styles.toastAction}
          onClick={() => {
            toast.onUndo?.();
            dismiss(toast.id);
          }}
        >
          {t('common.undo')}
        </button>
      ) : null}
    </div>
  );
}

export function ToastHost() {
  const toasts = useToastStore((state) => state.toasts);
  return (
    <div className={styles.toasts} role="status" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
