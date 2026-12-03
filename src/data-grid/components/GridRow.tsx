import { memo, type CSSProperties, type ReactNode } from 'react';
import { flexRender, type Column, type Row } from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import styles from '../styles/DataGrid.module.css';

export interface ColumnRenderSpec<TData extends object> {
  column: Column<TData, unknown>;
  id: string;
  isSelect: boolean;
  pinSide: 'left' | 'right' | false;
  accessorKey: keyof TData | undefined;
  hasCustomCell: boolean;
  baseCellClass: string;
  activeCellClass: string;
  cellStyle: CSSProperties;
}

export interface GridRowProps<TData extends object> {
  row: Row<TData>;
  rowId: string;
  rowIndex: number;
  virtualStart: number;
  rowHeight: number;
  columnSpecs: readonly ColumnRenderSpec<TData>[];
  selectable: boolean;
  isSelected: boolean;
  activeColIndex: number;
}

const NOOP = () => {};

function GridRowInner<TData extends object>({
  row,
  rowId,
  rowIndex,
  virtualStart,
  rowHeight,
  columnSpecs,
  selectable,
  isSelected,
  activeColIndex,
}: GridRowProps<TData>) {
  const rowStyle: CSSProperties = {
    height: rowHeight,
    transform: `translateY(${virtualStart}px)`,
  };

  let cachedCells: ReturnType<Row<TData>['getAllCells']> | null = null;
  const findCell = (columnId: string) => {
    if (!cachedCells) cachedCells = row.getAllCells();
    for (let i = 0; i < cachedCells.length; i++) {
      const candidate = cachedCells[i];
      if (candidate && candidate.column.id === columnId) {
        return candidate;
      }
    }
    return undefined;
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
      className={cn(
        styles.row,
        rowIndex % 2 === 0 ? styles.rowEven : styles.rowOdd,
        isSelected && styles.rowSelected,
      )}
    >
      {columnSpecs.map((spec, colIndex) => {
        const isActive = activeColIndex === colIndex;
        const cellClass = isActive ? spec.activeCellClass : spec.baseCellClass;

        if (spec.isSelect) {
          return (
            <div
              key={spec.id}
              role="gridcell"
              aria-colindex={colIndex + 1}
              tabIndex={isActive ? 0 : -1}
              data-row-index={rowIndex}
              data-col-index={colIndex}
              data-active={isActive ? 'true' : undefined}
              data-pinned={spec.pinSide || undefined}
              style={spec.cellStyle}
              className={cellClass}
            >
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={isSelected}
                tabIndex={-1}
                aria-label={`Select row ${rowId}`}
                onChange={NOOP}
              />
            </div>
          );
        }

        let renderedContent: ReactNode = null;
        if (spec.hasCustomCell) {
          const cell = findCell(spec.id);
          if (cell) {
            renderedContent = flexRender(spec.column.columnDef.cell, cell.getContext());
          }
        } else {
          const raw =
            spec.accessorKey !== undefined
              ? row.original[spec.accessorKey]
              : row.getValue(spec.id);
          renderedContent = (raw as string | number | null | undefined) ?? null;
        }

        return (
          <div
            key={spec.id}
            role="gridcell"
            aria-colindex={colIndex + 1}
            tabIndex={isActive ? 0 : -1}
            data-row-index={rowIndex}
            data-col-index={colIndex}
            data-active={isActive ? 'true' : undefined}
            data-pinned={spec.pinSide || undefined}
            style={spec.cellStyle}
            className={cellClass}
          >
            <span className={styles.cellText}>{renderedContent}</span>
          </div>
        );
      })}
    </div>
  );
}

export const GridRow = memo(GridRowInner) as typeof GridRowInner;
