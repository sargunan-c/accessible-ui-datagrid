import type { Column, Row } from '@tanstack/react-table';
import type { VirtualItem } from '@tanstack/react-virtual';
import { Skeleton } from '../../components/Skeleton';
import type { StickyOffsets } from '../hooks/useGridPinning';
import type { GridCellCoordinate, GridPinSide } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';
import { GridRow } from './GridRow';

export interface GridBodyProps<TData extends object> {
  rows: readonly Row<TData>[];
  virtualItems: readonly VirtualItem[];
  totalHeight: number;
  rowHeight: number;
  orderedColumns: readonly Column<TData, unknown>[];
  stickyOffsets: StickyOffsets;
  getColumnPinSide: (columnId: string) => GridPinSide;
  selectable: boolean;
  selectedSet: ReadonlySet<string>;
  activeCell: GridCellCoordinate;
  loading: boolean;
  emptyMessage: string;
  onFocusCell: (rowIndex: number, colIndex: number) => void;
  onRowSelect: (rowId: string, shiftKey: boolean) => void;
}

export function GridBody<TData extends object>({
  rows,
  virtualItems,
  totalHeight,
  rowHeight,
  orderedColumns,
  stickyOffsets,
  getColumnPinSide,
  selectable,
  selectedSet,
  activeCell,
  loading,
  emptyMessage,
  onFocusCell,
  onRowSelect,
}: GridBodyProps<TData>) {
  if (loading) {
    return (
      <div role="rowgroup" className={styles.bodyGroup}>
        <div className={styles.skeletonList}>
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} variant="text" height={24} label="Loading grid rows" />
          ))}
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div role="rowgroup" className={styles.bodyGroup}>
        <div role="row" aria-rowindex={2} className={styles.emptyOverlay}>
          <div role="gridcell" aria-colindex={1}>
            {emptyMessage}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="rowgroup"
      className={styles.bodyGroup}
      style={{ height: totalHeight }}
      data-testid="grid-body"
    >
      {virtualItems.map((virtualRow) => {
        const row = rows[virtualRow.index];
        if (!row) return null;
        const rowId = row.id;

        return (
          <GridRow
            key={rowId}
            row={row}
            rowId={rowId}
            rowIndex={virtualRow.index}
            virtualStart={virtualRow.start}
            rowHeight={rowHeight}
            orderedColumns={orderedColumns}
            stickyOffsets={stickyOffsets}
            getColumnPinSide={getColumnPinSide}
            selectable={selectable}
            isSelected={selectedSet.has(rowId)}
            activeColIndex={
              activeCell.rowIndex === virtualRow.index ? activeCell.colIndex : -1
            }
            onFocusCell={onFocusCell}
            onRowSelect={onRowSelect}
          />
        );
      })}
    </div>
  );
}
