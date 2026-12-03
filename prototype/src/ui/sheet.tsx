import { useEffect, type ReactNode } from 'react';

import { IconButton } from './button';
import { cn } from './cn';

/**
 * Bottom sheet inside its positioned parent (the phone), with a scrim.
 * Escape and the scrim close it.
 */
export function Sheet({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button type="button" aria-label="Close" className="absolute inset-0 animate-fade bg-scrim" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className={cn('relative flex max-h-[88%] animate-sheet flex-col rounded-t-xl bg-surface shadow-pop', className)}>
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-line" aria-hidden />
        <div className="flex items-center justify-between gap-3 px-5 pt-2 pb-1">
          <h2 className="text-xl text-ink">{title}</h2>
          <IconButton icon="close" label="Close" size={44} onClick={onClose} />
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
      </div>
    </div>
  );
}

/** Centered dialog for confirmations (admin and app). */
export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  inline = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  actions: ReactNode;
  /** Inside the phone frame rather than over the whole window. */
  inline?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className={cn(inline ? 'absolute' : 'fixed', 'inset-0 z-[70] flex items-center justify-center p-4')}>
      <button type="button" aria-label="Close" className="absolute inset-0 animate-fade bg-scrim" onClick={onClose} />
      <div role="alertdialog" aria-modal="true" aria-label={title} className="relative w-full max-w-md animate-rise rounded-xl bg-surface p-6 shadow-pop">
        <h2 className="text-xl text-ink">{title}</h2>
        <div className="mt-2 text-[15px] text-ink-2">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{actions}</div>
      </div>
    </div>
  );
}
