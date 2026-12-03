import type { Row } from '@tanstack/react-table';
import type { VirtualItem } from '@tanstack/react-virtual';
import { Skeleton } from '../../components/Skeleton';
import type { GridCellCoordinate } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';
import { GridRow, type ColumnRenderSpec } from './GridRow';

export interface GridBodyProps<TData extends object> {
  rows: readonly Row<TData>[];
  virtualItems: readonly VirtualItem[];
  totalHeight: number;
  rowHeight: number;
  columnSpecs: readonly ColumnRenderSpec<TData>[];
  selectable: boolean;
  selectedSet: ReadonlySet<string>;
  activeCell: GridCellCoordinate;
  loading: boolean;
  emptyMessage: string;
}

export function GridBody<TData extends object>({
  rows,
  virtualItems,
  totalHeight,
  rowHeight,
  columnSpecs,
  selectable,
  selectedSet,
  activeCell,
  loading,
  emptyMessage,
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
            columnSpecs={columnSpecs}
            selectable={selectable}
            isSelected={selectedSet.has(rowId)}
            activeColIndex={
              activeCell.rowIndex === virtualRow.index ? activeCell.colIndex : -1
            }
          />
        );
      })}
    </div>
  );
}
