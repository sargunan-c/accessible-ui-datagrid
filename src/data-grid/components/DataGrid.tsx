import { useCallback, useMemo, useRef, useState } from 'react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import { useGridColumnSizing } from '../hooks/useGridColumnSizing';
import { useGridKeyboard } from '../hooks/useGridKeyboard';
import {
  computeStickyOffsets,
  useGridPinning,
  useOrderedColumnsWithPinning,
} from '../hooks/useGridPinning';
import { useGridSelection } from '../hooks/useGridSelection';
import { useGridSorting } from '../hooks/useGridSorting';
import { useVirtualRows } from '../hooks/useVirtualRows';
import type { DataGridProps } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';
import { GridBody } from './GridBody';
import { GridFooter } from './GridFooter';
import { GridHeader } from './GridHeader';

export function DataGrid<TData extends object>({
  data,
  columns,
  getRowId,
  ariaLabel = 'Enterprise Data Grid',
  rowHeight = 40,
  height = 520,
  overscan = 8,
  selectable = true,
  selectionMode = 'multiple',
  selectedRowIds,
  defaultSelectedRowIds,
  onSelectionChange,
  sorting: controlledSorting,
  defaultSorting,
  onSortingChange,
  columnPinning: controlledPinning,
  defaultColumnPinning,
  onColumnPinningChange,
  columnVisibility,
  onColumnVisibilityChange,
  loading = false,
  emptyMessage = 'No matching records found.',
  enableKeyboardNavigation = true,
  totalDatasetCount,
  className,
}: DataGridProps<TData>) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState('');

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);

  const initialPinning = useMemo(
    () =>
      defaultColumnPinning ?? {
        left: selectable ? ['__select__'] : [],
        right: [],
      },
    [defaultColumnPinning, selectable],
  );

  const { sorting, setSorting, cycleColumnSort } = useGridSorting({
    sorting: controlledSorting,
    defaultSorting,
    onSortingChange,
    onAnnounce: announce,
  });

  const { columnSizing, setColumnSizing, resizeByDelta, startResize } =
    useGridColumnSizing();

  const { columnPinning, pinColumn, getColumnPinSide } = useGridPinning({
    columnPinning: controlledPinning,
    defaultColumnPinning: initialPinning,
    onColumnPinningChange,
    onAnnounce: announce,
  });

  const tableColumns = useMemo<ColumnDef<TData, unknown>[]>(() => {
    if (!selectable) return columns;
    const selectColumn: ColumnDef<TData, unknown> = {
      id: '__select__',
      header: 'Select',
      size: 48,
      minSize: 48,
      maxSize: 48,
      enableSorting: false,
      enableResizing: false,
      meta: { align: 'center', minWidth: 48, maxWidth: 48, pinnable: false },
    };
    return [selectColumn, ...columns];
  }, [columns, selectable]);

  const table = useReactTable({
    data: data as TData[],
    columns: tableColumns,
    getRowId,
    state: {
      sorting,
      columnSizing,
      columnPinning,
      ...(columnVisibility ? { columnVisibility } : undefined),
    },
    onSortingChange: setSorting,
    onColumnSizingChange: setColumnSizing,
    onColumnVisibilityChange: onColumnVisibilityChange
      ? (updater) => {
          const next =
            typeof updater === 'function'
              ? updater(columnVisibility ?? {})
              : updater;
          onColumnVisibilityChange(next);
        }
      : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    columnResizeMode: 'onChange',
  });

  const rows = table.getRowModel().rows;
  const visibleColumns = table.getVisibleLeafColumns();
  const orderedColumns = useOrderedColumnsWithPinning(
    visibleColumns,
    getColumnPinSide,
  );

  const flatHeaders = table.getFlatHeaders();
  const headersByColumnId = useMemo(
    () => new Map(flatHeaders.map((header) => [header.column.id, header])),
    [flatHeaders],
  );

  const stickyOffsets = useMemo(
    () => computeStickyOffsets(orderedColumns, getColumnPinSide, columnSizing),
    [orderedColumns, getColumnPinSide, columnSizing],
  );

  const totalGridWidth = useMemo(
    () =>
      orderedColumns.reduce(
        (sum, col) => sum + (columnSizing[col.id] ?? col.getSize()),
        0,
      ),
    [orderedColumns, columnSizing],
  );

  const orderedRowIds = useMemo(() => rows.map((r) => r.id), [rows]);

  const {
    selectedSet,
    selectedCount,
    selectRow,
    selectRangeFromAnchor,
    toggleAllVisible,
  } = useGridSelection({
    selectionMode,
    selectedRowIds,
    defaultSelectedRowIds,
    onSelectionChange,
    orderedRowIds,
    onAnnounce: announce,
  });

  const getRowKey = useCallback(
    (row: (typeof rows)[number]) => row.id,
    [],
  );

  const { virtualItems, totalHeight, startIndex, endIndex, scrollToRowIndex } =
    useVirtualRows({
      rows,
      getRowKey,
      scrollElementRef: scrollContainerRef,
      rowHeight,
      viewportHeight: height,
      overscan,
    });

  const visibleRenderedIds = useMemo(
    () =>
      virtualItems
        .map((item) => rows[item.index]?.id)
        .filter((id): id is string => id !== undefined),
    [rows, virtualItems],
  );

  const allVisibleSelected =
    visibleRenderedIds.length > 0 &&
    visibleRenderedIds.every((id) => selectedSet.has(id));
  const someVisibleSelected =
    visibleRenderedIds.some((id) => selectedSet.has(id)) && !allVisibleSelected;

  const handleToggleAllVisible = useCallback(() => {
    toggleAllVisible(visibleRenderedIds);
  }, [toggleAllVisible, visibleRenderedIds]);

  const handleRowSelect = useCallback(
    (rowId: string, shiftKey: boolean) => {
      selectRow(rowId, { shiftKey, toggleOnly: true });
    },
    [selectRow],
  );

  const handleKeyboardToggleRow = useCallback(
    (rowIndex: number, shiftKey: boolean) => {
      const targetRow = rows[rowIndex];
      if (!targetRow || !selectable) return;
      selectRow(targetRow.id, { shiftKey, toggleOnly: true });
    },
    [rows, selectRow, selectable],
  );

  const handleKeyboardRangeRow = useCallback(
    (rowIndex: number) => {
      const targetRow = rows[rowIndex];
      if (!targetRow || !selectable) return;
      selectRangeFromAnchor(targetRow.id);
    },
    [rows, selectRangeFromAnchor, selectable],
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

  return (
    <div className={cn(styles.container, className)}>
      <div
        className="aui-sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="grid-live-region"
      >
        {announcement}
      </div>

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
        >
          <GridHeader
            orderedColumns={orderedColumns}
            headersByColumnId={headersByColumnId}
            stickyOffsets={stickyOffsets}
            getColumnPinSide={getColumnPinSide}
            selectable={selectable}
            allVisibleSelected={allVisibleSelected}
            someVisibleSelected={someVisibleSelected}
            onToggleAllVisible={handleToggleAllVisible}
            onCycleSort={cycleColumnSort}
            onPinColumn={pinColumn}
            onStartResize={startResize}
            onResizeByDelta={resizeByDelta}
          />

          <GridBody
            rows={rows}
            virtualItems={virtualItems}
            totalHeight={totalHeight}
            rowHeight={rowHeight}
            orderedColumns={orderedColumns}
            stickyOffsets={stickyOffsets}
            getColumnPinSide={getColumnPinSide}
            selectable={selectable}
            selectedSet={selectedSet}
            activeCell={activeCell}
            loading={loading}
            emptyMessage={emptyMessage}
            onFocusCell={handleCellFocus}
            onRowSelect={handleRowSelect}
          />
        </div>
      </div>

      <GridFooter
        totalRecords={totalDatasetCount ?? data.length}
        filteredRecords={rows.length}
        selectedCount={selectedCount}
        visibleStart={startIndex}
        visibleEnd={endIndex}
        mountedRowCount={loading || rows.length === 0 ? 0 : virtualItems.length}
      />
    </div>
  );
}
