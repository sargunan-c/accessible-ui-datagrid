import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import type { ComponentSize } from '../../types/common';
import { cn } from '../../utils/cn';
import styles from './Input.module.css';

export type InputType = 'text' | 'email' | 'password' | 'number';

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Input type */
  type?: InputType;
  /** Visible field label */
  label?: string;
  /** Visually hides label while keeping it accessible to screen readers */
  hideLabel?: boolean;
  /** Helper description displayed beneath the input */
  helperText?: string;
  /** Validation error message */
  error?: string;
  /** Size preset */
  size?: ComponentSize;
  /** Full-width layout */
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type = 'text',
    label,
    hideLabel = false,
    helperText,
    error,
    size = 'md',
    fullWidth = false,
    disabled = false,
    required = false,
    id,
    className,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? `aui-input-${generatedId}`;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  const describedBy = [ariaDescribedBy, errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn(styles.field, fullWidth && styles.fullWidth, className)}>
      {label && (
        <label
          htmlFor={inputId}
          className={cn(styles.label, hideLabel && 'aui-sr-only')}
        >
          <span>{label}</span>
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        type={type}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          styles.input,
          styles[size],
          error && styles.hasError,
          disabled && styles.disabled,
        )}
        {...rest}
      />
      {error && (
        <p id={errorId} className={styles.errorText} role="alert">
          {error}
        </p>
      )}
      {helperText && (
        <p id={helperId} className={styles.helperText}>
          {helperText}
        </p>
      )}
    </div>
  );
});
