import { memo, useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { flexRender, type Column, type Header } from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import type { StickyOffsets } from '../hooks/useGridPinning';
import type { GridColumnMeta, GridPinSide } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';

export interface GridHeaderProps<TData extends object> {
  orderedColumns: readonly Column<TData, unknown>[];
  headersByColumnId: ReadonlyMap<string, Header<TData, unknown>>;
  stickyOffsets: StickyOffsets;
  getColumnPinSide: (columnId: string) => GridPinSide;
  selectable: boolean;
  allVisibleSelected: boolean;
  someVisibleSelected: boolean;
  onToggleAllVisible: () => void;
  onCycleSort: (columnId: string, label: string) => void;
  onPinColumn: (columnId: string, side: GridPinSide, label: string) => void;
  onStartResize: (
    columnId: string,
    clientX: number,
    currentWidth: number,
    minWidth: number,
    maxWidth: number,
  ) => void;
  onResizeByDelta: (
    columnId: string,
    delta: number,
    currentWidth: number,
    minWidth: number,
    maxWidth: number,
  ) => void;
}

function getColumnLabel<TData extends object>(column: Column<TData, unknown>): string {
  const h = column.columnDef.header;
  return typeof h === 'string' ? h : column.id;
}

function GridHeaderInner<TData extends object>({
  orderedColumns,
  headersByColumnId,
  stickyOffsets,
  getColumnPinSide,
  selectable,
  allVisibleSelected,
  someVisibleSelected,
  onToggleAllVisible,
  onCycleSort,
  onPinColumn,
  onStartResize,
  onResizeByDelta,
}: GridHeaderProps<TData>) {
  const selectAllRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  return (
    <div role="rowgroup" className={styles.headerGroup}>
      <div role="row" aria-rowindex={1} className={styles.headerRow}>
        {orderedColumns.map((column, colIndex) => {
          const pinSide = getColumnPinSide(column.id);
          const stickyOffset =
            pinSide === 'left'
              ? stickyOffsets.leftOffsets[column.id]
              : pinSide === 'right'
                ? stickyOffsets.rightOffsets[column.id]
                : undefined;

          const width = column.getSize();
          const meta = column.columnDef.meta as GridColumnMeta | undefined;
          const minWidth = meta?.minWidth ?? column.columnDef.minSize ?? 80;
          const maxWidth = meta?.maxWidth ?? column.columnDef.maxSize ?? 640;
          const label = getColumnLabel(column);
          const header = headersByColumnId.get(column.id);

          const style: CSSProperties = {
            width,
            flexBasis: width,
            ...(pinSide === 'left' ? { left: stickyOffset ?? 0 } : undefined),
            ...(pinSide === 'right' ? { right: stickyOffset ?? 0 } : undefined),
          };

          if (column.id === '__select__') {
            return (
              <div
                key={column.id}
                role="columnheader"
                aria-colindex={colIndex + 1}
                aria-label="Select rows"
                style={style}
                className={cn(
                  styles.headerCell,
                  styles.alignCenter,
                  pinSide && styles.headerCellSticky,
                  stickyOffsets.lastLeftPinnedId === column.id && styles.pinShadowLeft,
                )}
              >
                {selectable && (
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    className={styles.checkbox}
                    checked={allVisibleSelected}
                    onChange={onToggleAllVisible}
                    aria-label="Select all visible rows"
                  />
                )}
              </div>
            );
          }

          const canSort = column.getCanSort();
          const sorted = column.getIsSorted();
          const ariaSort = canSort
            ? sorted === 'asc'
              ? 'ascending'
              : sorted === 'desc'
                ? 'descending'
                : 'none'
            : undefined;

          const canResize = column.getCanResize();
          const canPin = meta?.pinnable !== false;

          const handleResizeKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
            const step = event.shiftKey ? 40 : 16;
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              onResizeByDelta(column.id, step, width, minWidth, maxWidth);
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              onResizeByDelta(column.id, -step, width, minWidth, maxWidth);
            }
          };

          return (
            <div
              key={column.id}
              role="columnheader"
              aria-colindex={colIndex + 1}
              aria-sort={ariaSort}
              data-column-id={column.id}
              data-pinned={pinSide || undefined}
              style={style}
              className={cn(
                styles.headerCell,
                pinSide && styles.headerCellSticky,
                stickyOffsets.lastLeftPinnedId === column.id && styles.pinShadowLeft,
                stickyOffsets.firstRightPinnedId === column.id && styles.pinShadowRight,
              )}
            >
              <div className={styles.headerMain}>
                {canSort ? (
                  <button
                    type="button"
                    className={styles.sortButton}
                    onClick={() => onCycleSort(column.id, label)}
                    aria-label={`Sort by ${label}`}
                  >
                    <span className={styles.headerLabel}>
                      {header
                        ? flexRender(column.columnDef.header, header.getContext())
                        : label}
                    </span>
                    <span
                      className={
                        sorted ? styles.sortIndicator : styles.sortIndicatorMuted
                      }
                      aria-hidden="true"
                    >
                      {sorted === 'asc' ? '▲' : sorted === 'desc' ? '▼' : '⇅'}
                    </span>
                  </button>
                ) : (
                  <span className={styles.headerLabel}>
                    {header
                      ? flexRender(column.columnDef.header, header.getContext())
                      : label}
                  </span>
                )}
              </div>

              {canPin && (
                <div className={styles.pinActions}>
                  {pinSide !== 'left' && (
                    <button
                      type="button"
                      className={styles.pinButton}
                      onClick={() => onPinColumn(column.id, 'left', label)}
                      aria-label={`Pin ${label} left`}
                      title={`Pin ${label} left`}
                    >
                      ⇤
                    </button>
                  )}
                  {pinSide !== 'right' && (
                    <button
                      type="button"
                      className={styles.pinButton}
                      onClick={() => onPinColumn(column.id, 'right', label)}
                      aria-label={`Pin ${label} right`}
                      title={`Pin ${label} right`}
                    >
                      ⇥
                    </button>
                  )}
                  {pinSide && (
                    <button
                      type="button"
                      className={cn(styles.pinButton, styles.pinButtonActive)}
                      onClick={() => onPinColumn(column.id, false, label)}
                      aria-label={`Unpin ${label}`}
                      title={`Unpin ${label}`}
                    >
                      ×
                    </button>
                  )}
                </div>
              )}

              {canResize && (
                <button
                  type="button"
                  aria-label={`Resize ${label} column`}
                  title={`Resize ${label} column (drag or press Left/Right arrows)`}
                  className={styles.resizeHandle}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onStartResize(column.id, e.clientX, width, minWidth, maxWidth);
                  }}
                  onKeyDown={handleResizeKeyDown}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const GridHeader = memo(GridHeaderInner) as typeof GridHeaderInner;
