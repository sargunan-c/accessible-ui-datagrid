import { memo, useCallback, useMemo, useRef, type CSSProperties, type FocusEvent, type MouseEvent } from 'react';
import type { Column, Header, Row } from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import { useGridKeyboard } from '../hooks/useGridKeyboard';
import type { StickyOffsets } from '../hooks/useGridPinning';
import { useVirtualRows } from '../hooks/useVirtualRows';
import type { GridColumnMeta, GridPinSide, GridSelectionMode } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';
import { GridBody } from './GridBody';
import { GridFooter } from './GridFooter';
import { GridHeader } from './GridHeader';
import type { ColumnRenderSpec } from './GridRow';

export interface GridScrollAreaProps<TData extends object> {
  rows: readonly Row<TData>[];
  orderedColumns: readonly Column<TData, unknown>[];
  headersByColumnId: ReadonlyMap<string, Header<TData, unknown>>;
  stickyOffsets: StickyOffsets;
  getColumnPinSide: (columnId: string) => GridPinSide;
  totalGridWidth: number;
  ariaLabel: string;
  rowHeight: number;
  height: number;
  overscan: number;
  selectable: boolean;
  selectionMode: GridSelectionMode;
  selectedSet: ReadonlySet<string>;
  selectedCount: number;
  loading: boolean;
  emptyMessage: string;
  enableKeyboardNavigation: boolean;
  totalRecords: number;
  onToggleAllVisible: (visibleIds: readonly string[]) => void;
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
  onRowSelect: (rowId: string, shiftKey: boolean) => void;
  onRangeSelectRow: (rowId: string) => void;
}

function GridScrollAreaInner<TData extends object>({
  rows,
  orderedColumns,
  headersByColumnId,
  stickyOffsets,
  getColumnPinSide,
  totalGridWidth,
  ariaLabel,
  rowHeight,
  height,
  overscan,
  selectable,
  selectionMode,
  selectedSet,
  selectedCount,
  loading,
  emptyMessage,
  enableKeyboardNavigation,
  totalRecords,
  onToggleAllVisible,
  onCycleSort,
  onPinColumn,
  onStartResize,
  onResizeByDelta,
  onRowSelect,
  onRangeSelectRow,
}: GridScrollAreaProps<TData>) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const getRowKey = useCallback((row: Row<TData>) => row.id, []);

  const { virtualItems, totalHeight, startIndex, endIndex, scrollToRowIndex } =
    useVirtualRows({
      rows,
      getRowKey,
      scrollElementRef: scrollContainerRef,
      rowHeight,
      viewportHeight: height,
      overscan,
    });

  const { allVisibleSelected, someVisibleSelected } = useMemo(() => {
    if (selectedCount === 0 || virtualItems.length === 0) {
      return { allVisibleSelected: false, someVisibleSelected: false };
    }
    let selectedInView = 0;
    let totalInView = 0;
    for (let i = 0; i < virtualItems.length; i++) {
      const row = rows[virtualItems[i]!.index];
      if (!row) continue;
      totalInView += 1;
      if (selectedSet.has(row.id)) {
        selectedInView += 1;
      }
    }
    return {
      allVisibleSelected: totalInView > 0 && selectedInView === totalInView,
      someVisibleSelected: selectedInView > 0 && selectedInView < totalInView,
    };
  }, [rows, selectedCount, selectedSet, virtualItems]);

  const virtualItemsRef = useRef(virtualItems);
  virtualItemsRef.current = virtualItems;
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const handleToggleAllVisibleClick = useCallback(() => {
    const currentItems = virtualItemsRef.current;
    const currentRows = rowsRef.current;
    const visibleIds: string[] = [];
    for (let i = 0; i < currentItems.length; i++) {
      const row = currentRows[currentItems[i]!.index];
      if (row) visibleIds.push(row.id);
    }
    onToggleAllVisible(visibleIds);
  }, [onToggleAllVisible]);

  const handleKeyboardToggleRow = useCallback(
    (rowIndex: number, shiftKey: boolean) => {
      const targetRow = rows[rowIndex];
      if (!targetRow || !selectable) return;
      onRowSelect(targetRow.id, shiftKey);
    },
    [onRowSelect, rows, selectable],
  );

  const handleKeyboardRangeRow = useCallback(
    (rowIndex: number) => {
      const targetRow = rows[rowIndex];
      if (!targetRow || !selectable) return;
      onRangeSelectRow(targetRow.id);
    },
    [onRangeSelectRow, rows, selectable],
  );

  const pageSize = Math.max(1, Math.floor(height / rowHeight) - 1);

  const { activeCell, handleCellFocus, handleGridKeyDown } = useGridKeyboard({
    enabled: enableKeyboardNavigation && !loading,
    rowCount: rows.length,
    colCount: orderedColumns.length,
    pageSize,
    gridRef,
    scrollToRowIndex,
    onToggleRowSelection: selectable ? handleKeyboardToggleRow : undefined,
    onRangeSelectRow: selectable ? handleKeyboardRangeRow : undefined,
  });

  const handleGridFocus = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      const cellEl = target?.closest<HTMLElement>('[data-row-index][data-col-index]');
      if (!cellEl) return;
      const rowIndex = Number(cellEl.dataset.rowIndex);
      const colIndex = Number(cellEl.dataset.colIndex);
      if (!Number.isNaN(rowIndex) && !Number.isNaN(colIndex)) {
        handleCellFocus(rowIndex, colIndex);
      }
    },
    [handleCellFocus],
  );

  const handleGridClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!selectable) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('[role="columnheader"]')) return;
      const rowEl = target?.closest<HTMLElement>('[data-row-id]');
      const rowId = rowEl?.dataset.rowId;
      if (rowId) {
        onRowSelect(rowId, event.shiftKey);
      }
    },
    [onRowSelect, selectable],
  );

  const columnSpecs = useMemo<ColumnRenderSpec<TData>[]>(() => {
    return orderedColumns.map((column) => {
      const pinSide = getColumnPinSide(column.id);
      const stickyOffset =
        pinSide === 'left'
          ? stickyOffsets.leftOffsets[column.id]
          : pinSide === 'right'
            ? stickyOffsets.rightOffsets[column.id]
            : undefined;
      const meta = column.columnDef.meta as GridColumnMeta | undefined;
      const width = column.getSize();
      const isSelect = column.id === '__select__';
      const alignClass = isSelect
        ? styles.alignCenter
        : meta?.align === 'right'
          ? styles.alignRight
          : meta?.align === 'center'
            ? styles.alignCenter
            : styles.alignLeft;
      const isLastLeft = stickyOffsets.lastLeftPinnedId === column.id;
      const isFirstRight = stickyOffsets.firstRightPinnedId === column.id;
      const baseCellClass = cn(
        styles.cell,
        alignClass,
        pinSide && styles.cellSticky,
        isLastLeft && styles.pinShadowLeft,
        isFirstRight && styles.pinShadowRight,
      );
      const activeCellClass = cn(baseCellClass, styles.cellActive);
      const cellStyle: CSSProperties = {
        width,
        flexBasis: width,
        ...(pinSide === 'left' ? { left: stickyOffset ?? 0 } : undefined),
        ...(pinSide === 'right' ? { right: stickyOffset ?? 0 } : undefined),
      };
      const accessorKey = (column.columnDef as { accessorKey?: keyof TData }).accessorKey;

      return {
        column,
        id: column.id,
        isSelect,
        pinSide,
        accessorKey,
        hasCustomCell: typeof column.columnDef.cell === 'function',
        baseCellClass,
        activeCellClass,
        cellStyle,
      };
    });
  }, [getColumnPinSide, orderedColumns, stickyOffsets]);

  return (
    <>
      <div
        ref={scrollContainerRef}
        className={styles.viewport}
        style={{ height }}
        data-testid="grid-viewport"
      >
        <div
          ref={gridRef}
          role="grid"
          tabIndex={-1}
          aria-label={ariaLabel}
          aria-rowcount={rows.length + 1}
          aria-colcount={orderedColumns.length}
          aria-multiselectable={
            selectable && selectionMode === 'multiple' ? true : undefined
          }
          aria-busy={loading || undefined}
          className={styles.grid}
          style={{ width: totalGridWidth }}
          onKeyDown={handleGridKeyDown}
          onFocus={handleGridFocus}
          onClick={handleGridClick}
        >
          <GridHeader
            orderedColumns={orderedColumns}
            headersByColumnId={headersByColumnId}
            stickyOffsets={stickyOffsets}
            getColumnPinSide={getColumnPinSide}
            selectable={selectable}
            allVisibleSelected={allVisibleSelected}
            someVisibleSelected={someVisibleSelected}
            onToggleAllVisible={handleToggleAllVisibleClick}
            onCycleSort={onCycleSort}
            onPinColumn={onPinColumn}
            onStartResize={onStartResize}
            onResizeByDelta={onResizeByDelta}
          />

          <GridBody
            rows={rows}
            virtualItems={virtualItems}
            totalHeight={totalHeight}
            rowHeight={rowHeight}
            columnSpecs={columnSpecs}
            selectable={selectable}
            selectedSet={selectedSet}
            activeCell={activeCell}
            loading={loading}
            emptyMessage={emptyMessage}
          />
        </div>
      </div>

      <GridFooter
        totalRecords={totalRecords}
        filteredRecords={rows.length}
        selectedCount={selectedCount}
        visibleStart={startIndex}
        visibleEnd={endIndex}
        mountedRowCount={loading || rows.length === 0 ? 0 : virtualItems.length}
      />
    </>
  );
}

export const GridScrollArea = memo(GridScrollAreaInner) as typeof GridScrollAreaInner;
