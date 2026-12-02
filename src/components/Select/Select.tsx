import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import type { ComponentSize } from '../../types/common';
import { cn } from '../../utils/cn';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'value' | 'defaultValue' | 'onChange'> {
  /** Select options */
  options: SelectOption[];
  /** Controlled selected value */
  value?: string;
  /** Uncontrolled initial selected value */
  defaultValue?: string;
  /** Callback invoked with the new selected value */
  onValueChange?: (value: string) => void;
  /** Native change handler */
  onChange?: React.ChangeEventHandler<HTMLSelectElement>;
  /** Visible field label */
  label?: string;
  /** Visually hides label while keeping it accessible */
  hideLabel?: boolean;
  /** Optional placeholder option label */
  placeholder?: string;
  /** Helper text */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Text rendered when options array is empty */
  emptyMessage?: string;
  /** Size preset */
  size?: ComponentSize;
  /** Stretches select to full width */
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    options,
    value,
    defaultValue = '',
    onValueChange,
    onChange,
    label,
    hideLabel = false,
    placeholder,
    helperText,
    error,
    emptyMessage = 'No options available',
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
  const selectId = id ?? `aui-select-${generatedId}`;
  const helperId = helperText ? `${selectId}-helper` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const emptyId = options.length === 0 ? `${selectId}-empty` : undefined;

  const [selectedValue, setSelectedValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const isEmpty = options.length === 0;
  const describedBy =
    [ariaDescribedBy, errorId, helperId, emptyId].filter(Boolean).join(' ') || undefined;

  const handleChange: React.ChangeEventHandler<HTMLSelectElement> = (event) => {
    setSelectedValue(event.target.value);
    onChange?.(event);
  };

  return (
    <div className={cn(styles.field, fullWidth && styles.fullWidth, className)}>
      {label && (
        <label
          htmlFor={selectId}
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
      <div className={styles.selectWrapper}>
        <select
          ref={ref}
          id={selectId}
          value={selectedValue}
          onChange={handleChange}
          disabled={disabled || isEmpty}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            styles.select,
            styles[size],
            error && styles.hasError,
            (disabled || isEmpty) && styles.disabled,
          )}
          {...rest}
        >
          {isEmpty ? (
            <option value="">{emptyMessage}</option>
          ) : (
            <>
              {placeholder && (
                <option value="" disabled={required}>
                  {placeholder}
                </option>
              )}
              {options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))}
            </>
          )}
        </select>
        <span className={styles.chevron} aria-hidden="true">
          ▾
        </span>
      </div>
      {isEmpty && (
        <p id={emptyId} className={styles.emptyText}>
          {emptyMessage}
        </p>
      )}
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
