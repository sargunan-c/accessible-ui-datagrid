import { memo, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { flexRender, type Column, type Row } from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import type { StickyOffsets } from '../hooks/useGridPinning';
import type { GridColumnMeta, GridPinSide } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';
import { GridCell } from './GridCell';

export interface GridRowProps<TData extends object> {
  row: Row<TData>;
  rowId: string;
  rowIndex: number;
  virtualStart: number;
  rowHeight: number;
  orderedColumns: readonly Column<TData, unknown>[];
  stickyOffsets: StickyOffsets;
  getColumnPinSide: (columnId: string) => GridPinSide;
  selectable: boolean;
  isSelected: boolean;
  activeColIndex: number;
  onFocusCell: (rowIndex: number, colIndex: number) => void;
  onRowSelect: (rowId: string, shiftKey: boolean) => void;
}

function GridRowInner<TData extends object>({
  row,
  rowId,
  rowIndex,
  virtualStart,
  rowHeight,
  orderedColumns,
  stickyOffsets,
  getColumnPinSide,
  selectable,
  isSelected,
  activeColIndex,
  onFocusCell,
  onRowSelect,
}: GridRowProps<TData>) {
  const rowStyle: CSSProperties = {
    height: rowHeight,
    transform: `translateY(${virtualStart}px)`,
  };

  const visibleCells = row.getVisibleCells();
  const findCell = (columnId: string) => {
    for (let i = 0; i < visibleCells.length; i++) {
      const candidate = visibleCells[i];
      if (candidate && candidate.column.id === columnId) {
        return candidate;
      }
    }
    return undefined;
  };

  const handleRowClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!selectable) return;
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'INPUT' && target.getAttribute('type') === 'checkbox') {
      return;
    }
    onRowSelect(rowId, event.shiftKey);
  };

  const handleRowKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!selectable || event.target !== event.currentTarget) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onRowSelect(rowId, event.shiftKey);
    }
  };

  return (
    <div
      role="row"
      tabIndex={-1}
      aria-rowindex={rowIndex + 2}
      aria-selected={selectable ? isSelected : undefined}
      data-row-id={rowId}
      data-index={rowIndex}
      style={rowStyle}
      onClick={handleRowClick}
      onKeyDown={handleRowKeyDown}
      className={cn(
        styles.row,
        rowIndex % 2 === 0 ? styles.rowEven : styles.rowOdd,
        isSelected && styles.rowSelected,
      )}
    >
      {orderedColumns.map((column, colIndex) => {
        const cell = findCell(column.id);
        const pinSide = getColumnPinSide(column.id);
        const stickyOffset =
          pinSide === 'left'
            ? stickyOffsets.leftOffsets[column.id]
            : pinSide === 'right'
              ? stickyOffsets.rightOffsets[column.id]
              : undefined;

        const meta = column.columnDef.meta as GridColumnMeta | undefined;
        const isActive = activeColIndex === colIndex;

        if (column.id === '__select__') {
          return (
            <GridCell
              key={column.id}
              rowIndex={rowIndex}
              colIndex={colIndex}
              width={column.getSize()}
              align="center"
              isActive={isActive}
              pinSide={pinSide}
              stickyOffset={stickyOffset}
              isLastLeftPinned={stickyOffsets.lastLeftPinnedId === column.id}
              isFirstRightPinned={stickyOffsets.firstRightPinnedId === column.id}
              onFocusCell={onFocusCell}
            >
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={isSelected}
                tabIndex={-1}
                aria-label={`Select row ${rowId}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRowSelect(rowId, e.shiftKey);
                }}
                onChange={() => {}}
              />
            </GridCell>
          );
        }

        return (
          <GridCell
            key={column.id}
            rowIndex={rowIndex}
            colIndex={colIndex}
            width={column.getSize()}
            align={meta?.align ?? 'left'}
            isActive={isActive}
            pinSide={pinSide}
            stickyOffset={stickyOffset}
            isLastLeftPinned={stickyOffsets.lastLeftPinnedId === column.id}
            isFirstRightPinned={stickyOffsets.firstRightPinnedId === column.id}
            onFocusCell={onFocusCell}
          >
            <span className={styles.cellText}>
              {cell
                ? flexRender(cell.column.columnDef.cell, cell.getContext())
                : null}
            </span>
          </GridCell>
        );
      })}
    </div>
  );
}

export const GridRow = memo(GridRowInner) as typeof GridRowInner;
