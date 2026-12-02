import { memo, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { GridPinSide } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';

export interface GridCellProps {
  rowIndex: number;
  colIndex: number;
  width: number;
  align?: 'left' | 'center' | 'right';
  isActive: boolean;
  pinSide: GridPinSide;
  stickyOffset?: number;
  isLastLeftPinned?: boolean;
  isFirstRightPinned?: boolean;
  onFocusCell: (rowIndex: number, colIndex: number) => void;
  children: ReactNode;
}

export const GridCell = memo(function GridCell({
  rowIndex,
  colIndex,
  width,
  align = 'left',
  isActive,
  pinSide,
  stickyOffset,
  isLastLeftPinned = false,
  isFirstRightPinned = false,
  onFocusCell,
  children,
}: GridCellProps) {
  const style: CSSProperties = {
    width,
    flexBasis: width,
    ...(pinSide === 'left' ? { left: stickyOffset ?? 0 } : undefined),
    ...(pinSide === 'right' ? { right: stickyOffset ?? 0 } : undefined),
  };

  const alignClass =
    align === 'right'
      ? styles.alignRight
      : align === 'center'
        ? styles.alignCenter
        : styles.alignLeft;

  return (
    <div
      role="gridcell"
      aria-colindex={colIndex + 1}
      tabIndex={isActive ? 0 : -1}
      data-row-index={rowIndex}
      data-col-index={colIndex}
      data-active={isActive ? 'true' : undefined}
      data-pinned={pinSide || undefined}
      style={style}
      onFocus={() => onFocusCell(rowIndex, colIndex)}
      className={cn(
        styles.cell,
        alignClass,
        isActive && styles.cellActive,
        pinSide && styles.cellSticky,
        isLastLeftPinned && styles.pinShadowLeft,
        isFirstRightPinned && styles.pinShadowRight,
      )}
    >
      {children}
    </div>
  );
});
