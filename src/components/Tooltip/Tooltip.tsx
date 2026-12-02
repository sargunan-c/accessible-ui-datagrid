import {
  cloneElement,
  isValidElement,
  useCallback,
  useId,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import type { Placement } from '../../types/common';
import { cn } from '../../utils/cn';
import { composeEventHandlers } from '../../utils/composeEventHandlers';
import styles from './Tooltip.module.css';

interface TriggerInjectedProps {
  'aria-describedby'?: string;
  onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: (event: MouseEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
}

export interface TooltipProps {
  /** Tooltip text or content */
  content: ReactNode;
  /** Trigger element */
  children: ReactElement<TriggerInjectedProps>;
  /** Tooltip placement relative to trigger */
  placement?: Placement;
  /** Disable tooltip activation */
  disabled?: boolean;
  /** Optional class name on wrapper */
  className?: string;
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  disabled = false,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  const show = useCallback(() => {
    if (!disabled) setOpen(true);
  }, [disabled]);

  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
    }
  }, []);

  const isVisible = open && !disabled && Boolean(content);

  const existingDescribedBy = isValidElement(children)
    ? children.props['aria-describedby']
    : undefined;

  const describedBy = isVisible
    ? [existingDescribedBy, tooltipId].filter(Boolean).join(' ')
    : existingDescribedBy;

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        'aria-describedby': describedBy,
        onMouseEnter: composeEventHandlers(children.props.onMouseEnter, show),
        onMouseLeave: composeEventHandlers(children.props.onMouseLeave, hide),
        onFocus: composeEventHandlers(children.props.onFocus, show),
        onBlur: composeEventHandlers(children.props.onBlur, hide),
        onKeyDown: composeEventHandlers(children.props.onKeyDown, handleKeyDown),
      })
    : children;

  return (
    <span className={cn(styles.container, className)}>
      {trigger}
      {isVisible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(styles.tooltip, styles[placement])}
        >
          {content}
        </span>
      )}
    </span>
  );
}
