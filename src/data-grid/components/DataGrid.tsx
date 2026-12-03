import { useCallback, useMemo, useState } from 'react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import { useGridColumnSizing } from '../hooks/useGridColumnSizing';
import {
  computeStickyOffsets,
  useGridPinning,
  useOrderedColumnsWithPinning,
} from '../hooks/useGridPinning';
import { useGridSelection } from '../hooks/useGridSelection';
import { useGridSorting } from '../hooks/useGridSorting';
import type { DataGridProps } from '../types/grid.types';
import styles from '../styles/DataGrid.module.css';
import { GridScrollArea } from './GridScrollArea';

export function DataGrid<TData extends object>({
  data,
  columns,
  getRowId,
  ariaLabel = 'Enterprise Data Grid',
  rowHeight = 40,
  height = 520,
  overscan = 4,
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

  const headersByColumnId = useMemo(
    () => new Map(table.getFlatHeaders().map((header) => [header.column.id, header])),
    [table],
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

  const handleRowSelect = useCallback(
    (rowId: string, shiftKey: boolean) => {
      selectRow(rowId, { shiftKey, toggleOnly: true });
    },
    [selectRow],
  );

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

      <GridScrollArea
        rows={rows}
        orderedColumns={orderedColumns}
        headersByColumnId={headersByColumnId}
        stickyOffsets={stickyOffsets}
        getColumnPinSide={getColumnPinSide}
        totalGridWidth={totalGridWidth}
        ariaLabel={ariaLabel}
        rowHeight={rowHeight}
        height={height}
        overscan={overscan}
        selectable={selectable}
        selectionMode={selectionMode}
        selectedSet={selectedSet}
        selectedCount={selectedCount}
        loading={loading}
        emptyMessage={emptyMessage}
        enableKeyboardNavigation={enableKeyboardNavigation}
        totalRecords={totalDatasetCount ?? data.length}
        onToggleAllVisible={toggleAllVisible}
        onCycleSort={cycleColumnSort}
        onPinColumn={pinColumn}
        onStartResize={startResize}
        onResizeByDelta={resizeByDelta}
        onRowSelect={handleRowSelect}
        onRangeSelectRow={selectRangeFromAnchor}
      />
    </div>
  );
}
