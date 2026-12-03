import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './button';
import { IconButton } from './button';
import styles from './overlay.module.css';

/**
 * Keeps a native <dialog> in step with `isOpen`. Opening and closing a browser dialog is a
 * side effect on the DOM, so it belongs in an effect. The dialog traps focus, closes on
 * Escape and returns focus to the trigger for free.
 */
function useModal(isOpen: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);
  return ref;
}

interface DrawerProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** Side sheet for details and edit forms (end edge, so it mirrors in Urdu). */
export function Drawer({ isOpen, title, onClose, children, footer }: DrawerProps) {
  const ref = useModal(isOpen);
  const { t } = useTranslation();
  return (
    <dialog
      ref={ref}
      className={styles.drawer}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {isOpen ? (
        <>
          <div className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <IconButton icon={X} label={t('common.close')} onClick={onClose} />
          </div>
          <div className={styles.body}>{children}</div>
          {footer ? <div className={styles.footer}>{footer}</div> : null}
        </>
      ) : null}
    </dialog>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Extra content, e.g. a type-to-confirm field. */
  children?: ReactNode;
  isConfirmDisabled?: boolean;
}

/** Destructive confirmation. Cancel comes before the action, so the dialog focuses it first. */
export function ConfirmDialog({
  isOpen,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  children,
  isConfirmDisabled = false,
}: ConfirmDialogProps) {
  const ref = useModal(isOpen);
  const { t } = useTranslation();
  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-label={title}
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      {isOpen ? (
        <>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.dialogBody}>{body}</p>
          {children}
          <div className={styles.footer}>
            <Button onClick={onCancel}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={onConfirm} disabled={isConfirmDisabled}>
              {confirmLabel}
            </Button>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
