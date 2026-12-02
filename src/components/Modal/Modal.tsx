import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { cn } from '../../utils/cn';
import styles from './Modal.module.css';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps {
  /** Controls whether the modal is open */
  open: boolean;
  /** Called when the modal requests to close */
  onClose: () => void;
  /** Dialog title shown in the header */
  title?: ReactNode;
  /** Optional subtitle/description */
  description?: ReactNode;
  /** Modal body content */
  children?: ReactNode;
  /** Optional footer slot */
  footer?: ReactNode;
  /** Optional custom header slot overriding title */
  header?: ReactNode;
  /** Width preset */
  size?: ModalSize;
  /** Show close button in top-right corner */
  showCloseButton?: boolean;
  /** Close when pressing Escape */
  closeOnEscape?: boolean;
  /** Close when clicking the backdrop */
  closeOnBackdropClick?: boolean;
  /** Accessible label if no visible title is supplied */
  ariaLabel?: string;
  /** Additional CSS class on dialog panel */
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  header,
  size = 'md',
  showCloseButton = true,
  closeOnEscape = true,
  closeOnBackdropClick = true,
  ariaLabel,
  className,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useFocusTrap(dialogRef, open, closeOnEscape ? onClose : undefined);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !closeOnBackdropClick) return;
    const backdrop = backdropRef.current;
    if (!backdrop) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (event.target === backdrop) {
        onClose();
      }
    };

    backdrop.addEventListener('mousedown', handleMouseDown);
    return () => {
      backdrop.removeEventListener('mousedown', handleMouseDown);
    };
  }, [open, closeOnBackdropClick, onClose]);

  if (!open) return null;

  const content = (
    <div
      ref={backdropRef}
      className={styles.backdrop}
      data-testid="modal-backdrop"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title || header ? titleId : undefined}
        aria-label={!title && !header ? (ariaLabel ?? 'Dialog') : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(styles.dialog, styles[size], className)}
      >
        {(header || title || showCloseButton) && (
          <div className={styles.header}>
            <div className={styles.headerText}>
              {header ? (
                <div id={titleId}>{header}</div>
              ) : (
                title && (
                  <h2 id={titleId} className={styles.title}>
                    {title}
                  </h2>
                )
              )}
              {description && (
                <p id={descriptionId} className={styles.description}>
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                type="button"
                className={styles.closeButton}
                onClick={onClose}
                aria-label="Close modal"
              >
                <span aria-hidden="true">✕</span>
              </button>
            )}
          </div>
        )}

        <div className={styles.body}>{children}</div>

        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
