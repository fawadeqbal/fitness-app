import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

import { Icon } from './icon';

interface ToastSpec {
  id: number;
  text: string;
  icon?: string;
  undo?: () => void;
}

const ToastCtx = createContext<(t: Omit<ToastSpec, 'id'>) => void>(() => undefined);

/** Show a short message, with Undo when the action can be reversed. */
export const useToast = () => useContext(ToastCtx);

const TOAST_MS = 4000;

/** Holds the toast for one surface (the phone or the admin panel). `fixed` pins it to the window. */
export function ToastHost({ children, fixed = false }: { children: ReactNode; fixed?: boolean }) {
  const [toast, setToast] = useState<ToastSpec | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((t: Omit<ToastSpec, 'id'>) => {
    window.clearTimeout(timer.current);
    setToast({ ...t, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className={`${fixed ? 'fixed' : 'absolute'} inset-x-0 bottom-24 z-[60] flex justify-center px-4 pointer-events-none`}>
        {toast ? (
          <div key={toast.id} className="pointer-events-auto flex min-h-12 max-w-sm animate-rise items-center gap-3 rounded-full bg-inverse py-1.5 ps-4 pe-1.5 text-[15px] text-ink-inverse shadow-pop">
            {toast.icon ? <Icon name={toast.icon} size={20} fill /> : null}
            <span className="min-w-0 flex-1">{toast.text}</span>
            {toast.undo ? (
              <button
                type="button"
                className="h-10 rounded-full px-4 font-semibold text-ink-inverse underline-offset-2 hover:underline"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Undo
              </button>
            ) : (
              <span className="w-2" />
            )}
          </div>
        ) : null}
      </div>
    </ToastCtx.Provider>
  );
}
