import type { CSSProperties, HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import styles from './Skeleton.module.css';

export type SkeletonVariant = 'text' | 'circular' | 'rectangular';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Shape variant */
  variant?: SkeletonVariant;
  /** Width (CSS length or number in px) */
  width?: number | string;
  /** Height (CSS length or number in px) */
  height?: number | string;
  /** Number of lines for text variant */
  lines?: number;
  /** Accessible loading announcement */
  label?: string;
}

function toCssDimension(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 1,
  label = 'Loading content',
  className,
  style,
  ...rest
}: SkeletonProps) {
  const inlineStyle: CSSProperties = {
    width: toCssDimension(width),
    height: toCssDimension(height),
    ...style,
  };

  if (variant === 'text' && lines > 1) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={cn(styles.stack, className)}
        {...rest}
      >
        {Array.from({ length: lines }).map((_, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className={cn(styles.skeleton, styles.text)}
            style={{
              ...inlineStyle,
              width: idx === lines - 1 && !width ? '72%' : inlineStyle.width,
            }}
          />
        ))}
        <span className="aui-sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn(styles.skeleton, styles[variant], className)}
      style={inlineStyle}
      {...rest}
    >
      <span className="aui-sr-only">{label}</span>
    </div>
  );
}
