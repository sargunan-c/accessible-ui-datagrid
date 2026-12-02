import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { Skeleton } from '../Skeleton';
import styles from './Table.module.css';

export type SortDirection = 'asc' | 'desc';

export interface TableSortState {
  columnId: string;
  direction: SortDirection;
}

export interface TableColumn<T> {
  /** Unique column identifier */
  id: string;
  /** Column header label */
  header: ReactNode;
  /** Key on row object used for default value extraction and sorting */
  accessorKey?: keyof T;
  /** Custom value extractor */
  accessorFn?: (row: T) => string | number | boolean | Date | null | undefined;
  /** Custom typed cell renderer */
  cell?: (row: T, rowIndex: number) => ReactNode;
  /** Enable sorting on this column */
  sortable?: boolean;
  /** Custom comparator for sorting */
  sortFn?: (a: T, b: T) => number;
  /** Horizontal alignment */
  align?: 'left' | 'center' | 'right';
  /** Explicit column width */
  width?: string | number;
}

export interface TableProps<T> {
  /** Row records */
  data: readonly T[];
  /** Typed column definitions */
  columns: readonly TableColumn<T>[];
  /** Stable unique row ID extractor (required for selection and stable React keys) */
  getRowId: (row: T, index: number) => string;
  /** Accessible table caption */
  caption?: string;
  /** Visually hide caption while retaining screen-reader announcement */
  hideCaption?: boolean;
  /** Controlled sort state */
  sort?: TableSortState | null;
  /** Uncontrolled initial sort state */
  defaultSort?: TableSortState | null;
  /** Sort change callback */
  onSortChange?: (nextSort: TableSortState | null) => void;
  /** Enable row selection checkboxes */
  selectable?: boolean;
  /** Controlled selected row IDs */
  selectedRowIds?: readonly string[];
  /** Default selected row IDs (uncontrolled) */
  defaultSelectedRowIds?: readonly string[];
  /** Selection change callback */
  onSelectionChange?: (selectedIds: string[]) => void;
  /** Loading state displaying skeleton rows */
  loading?: boolean;
  /** Number of skeleton rows while loading */
  loadingRowCount?: number;
  /** Custom empty state content */
  emptyState?: ReactNode;
  /** Message shown when data is empty */
  emptyMessage?: string;
  /** Optional row click handler */
  onRowClick?: (row: T) => void;
  /** Optional accessible label for the scroll wrapper */
  ariaLabel?: string;
  className?: string;
}

function defaultCompareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

function extractValue<T>(row: T, col: TableColumn<T>): unknown {
  if (col.accessorFn) return col.accessorFn(row);
  if (col.accessorKey !== undefined) return row[col.accessorKey];
  return undefined;
}

export function Table<T>({
  data,
  columns,
  getRowId,
  caption,
  hideCaption = false,
  sort: controlledSort,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selectedRowIds: controlledSelectedIds,
  defaultSelectedRowIds = [],
  onSelectionChange,
  loading = false,
  loadingRowCount = 5,
  emptyState,
  emptyMessage = 'No records to display.',
  onRowClick,
  ariaLabel = 'Data table',
  className,
}: TableProps<T>) {
  const [uncontrolledSort, setUncontrolledSort] = useState<TableSortState | null>(defaultSort);
  const sortState = controlledSort !== undefined ? controlledSort : uncontrolledSort;

  const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>(() => [
    ...defaultSelectedRowIds,
  ]);
  const activeSelectedIds = controlledSelectedIds ?? uncontrolledSelected;
  const selectedSet = useMemo(() => new Set(activeSelectedIds), [activeSelectedIds]);

  const updateSelection = useCallback(
    (nextIds: string[]) => {
      if (controlledSelectedIds === undefined) {
        setUncontrolledSelected(nextIds);
      }
      onSelectionChange?.(nextIds);
    },
    [controlledSelectedIds, onSelectionChange],
  );

  const handleSortClick = useCallback(
    (columnId: string) => {
      let next: TableSortState | null;
      if (!sortState || sortState.columnId !== columnId) {
        next = { columnId, direction: 'asc' };
      } else if (sortState.direction === 'asc') {
        next = { columnId, direction: 'desc' };
      } else {
        next = null;
      }

      if (controlledSort === undefined) {
        setUncontrolledSort(next);
      }
      onSortChange?.(next);
    },
    [controlledSort, onSortChange, sortState],
  );

  const sortedData = useMemo(() => {
    if (!sortState) return data;
    const col = columns.find((c) => c.id === sortState.columnId);
    if (!col) return data;

    const factor = sortState.direction === 'asc' ? 1 : -1;
    return [...data].sort((a, b) => {
      if (col.sortFn) {
        return col.sortFn(a, b) * factor;
      }
      return defaultCompareValues(extractValue(a, col), extractValue(b, col)) * factor;
    });
  }, [columns, data, sortState]);

  const allRowIds = useMemo(
    () => sortedData.map((row, idx) => getRowId(row, idx)),
    [sortedData, getRowId],
  );

  const selectedVisibleCount = useMemo(
    () => allRowIds.filter((id) => selectedSet.has(id)).length,
    [allRowIds, selectedSet],
  );

  const allSelected = allRowIds.length > 0 && selectedVisibleCount === allRowIds.length;
  const someSelected = selectedVisibleCount > 0 && !allSelected;

  const selectAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const handleToggleAll = () => {
    if (allSelected) {
      updateSelection([]);
    } else {
      updateSelection(allRowIds);
    }
  };

  const handleToggleRow = (rowId: string) => {
    if (selectedSet.has(rowId)) {
      updateSelection(activeSelectedIds.filter((id) => id !== rowId));
    } else {
      updateSelection([...activeSelectedIds, rowId]);
    }
  };

  const totalColCount = columns.length + (selectable ? 1 : 0);

  return (
    <div
      className={cn(styles.wrapper, className)}
      role="region"
      aria-label={caption ?? ariaLabel}
    >
      <table className={styles.table}>
        {caption && (
          <caption className={cn(styles.caption, hideCaption && 'aui-sr-only')}>
            {caption}
          </caption>
        )}
        <thead>
          <tr>
            {selectable && (
              <th scope="col" className={cn(styles.th, styles.checkboxCell)}>
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleToggleAll}
                  aria-label="Select all rows"
                  disabled={loading || sortedData.length === 0}
                />
              </th>
            )}
            {columns.map((col) => {
              const isSorted = sortState?.columnId === col.id;
              const ariaSort = col.sortable
                ? isSorted
                  ? sortState.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
                : undefined;

              return (
                <th
                  key={col.id}
                  scope="col"
                  aria-sort={ariaSort}
                  style={{ width: col.width }}
                  className={cn(styles.th, col.align && styles[col.align])}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className={styles.sortButton}
                      onClick={() => handleSortClick(col.id)}
                    >
                      <span>{col.header}</span>
                      <span className={styles.sortIcon} aria-hidden="true">
                        {isSorted ? (sortState.direction === 'asc' ? '▲' : '▼') : '⇅'}
                      </span>
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {loading ? (
            Array.from({ length: loadingRowCount }).map((_, rowIdx) => (
              <tr key={`skeleton-${rowIdx}`} className={styles.tr}>
                {selectable && (
                  <td className={cn(styles.td, styles.checkboxCell)}>
                    <Skeleton variant="rectangular" width={16} height={16} label="Loading row" />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.id} className={styles.td}>
                    <Skeleton variant="text" width="80%" label="Loading cell" />
                  </td>
                ))}
              </tr>
            ))
          ) : sortedData.length === 0 ? (
            <tr>
              <td colSpan={totalColCount} className={styles.emptyCell}>
                {emptyState ?? emptyMessage}
              </td>
            </tr>
          ) : (
            sortedData.map((row, rowIndex) => {
              const rowId = getRowId(row, rowIndex);
              const isSelected = selectedSet.has(rowId);

              return (
                <tr
                  key={rowId}
                  aria-selected={selectable ? isSelected : undefined}
                  className={cn(
                    styles.tr,
                    isSelected && styles.selectedRow,
                    onRowClick && styles.clickableRow,
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {selectable && (
                    <td
                      className={cn(styles.td, styles.checkboxCell)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleRow(rowId)}
                        aria-label={`Select row ${rowId}`}
                      />
                    </td>
                  )}
                  {columns.map((col) => {
                    const value = extractValue(row, col);
                    const rendered = col.cell
                      ? col.cell(row, rowIndex)
                      : value === null || value === undefined
                        ? ''
                        : String(value);

                    return (
                      <td
                        key={col.id}
                        className={cn(styles.td, col.align && styles[col.align])}
                      >
                        {rendered}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
