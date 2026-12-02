import type { ColumnDef, ColumnPinningState, SortingState } from '@tanstack/react-table';

export type Department =
  | 'Engineering'
  | 'Product'
  | 'Design'
  | 'Finance'
  | 'Operations'
  | 'Security'
  | 'People'
  | 'Sales';

export type EmploymentStatus = 'Active' | 'On Leave' | 'Remote' | 'Contract';

export interface EmployeeRecord {
  id: string;
  employeeName: string;
  email: string;
  department: Department;
  location: string;
  jobTitle: string;
  salary: number;
  status: EmploymentStatus;
  joiningDate: string;
  performanceScore: number;
}

export type GridSelectionMode = 'single' | 'multiple';
export type GridPinSide = 'left' | 'right' | false;

export interface GridCellCoordinate {
  rowIndex: number;
  colIndex: number;
}

export interface GridColumnMeta {
  align?: 'left' | 'center' | 'right';
  isNumeric?: boolean;
  minWidth?: number;
  maxWidth?: number;
  pinnable?: boolean;
}

export interface DataGridFilterState {
  search: string;
  department: string;
  status: string;
}

export interface DataGridProps<TData extends object> {
  /** Dataset rows */
  data: readonly TData[];
  /** TanStack Table column definitions */
  columns: ColumnDef<TData, unknown>[];
  /** Stable unique row ID accessor */
  getRowId: (row: TData) => string;
  /** Accessible label for the grid */
  ariaLabel?: string;
  /** Fixed row height in px for virtualization */
  rowHeight?: number;
  /** Viewport height of the scrollable grid area */
  height?: number;
  /** Number of rows rendered outside the visible viewport */
  overscan?: number;
  /** Enable row selection */
  selectable?: boolean;
  /** Single or multiple row selection */
  selectionMode?: GridSelectionMode;
  /** Controlled selected row IDs */
  selectedRowIds?: readonly string[];
  /** Default selected row IDs */
  defaultSelectedRowIds?: readonly string[];
  /** Callback when selection changes */
  onSelectionChange?: (selectedIds: string[]) => void;
  /** Controlled sorting state */
  sorting?: SortingState;
  /** Default sorting state */
  defaultSorting?: SortingState;
  /** Callback when sorting changes */
  onSortingChange?: (sorting: SortingState) => void;
  /** Controlled column pinning state */
  columnPinning?: ColumnPinningState;
  /** Default column pinning state */
  defaultColumnPinning?: ColumnPinningState;
  /** Callback when column pinning changes */
  onColumnPinningChange?: (pinning: ColumnPinningState) => void;
  /** Controlled column visibility state */
  columnVisibility?: Record<string, boolean>;
  /** Callback when column visibility changes */
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  /** Loading state */
  loading?: boolean;
  /** Message shown when filtered/dataset rows are empty */
  emptyMessage?: string;
  /** Enable/disable keyboard navigation */
  enableKeyboardNavigation?: boolean;
  /** Optional total record count before filtering (for footer display) */
  totalDatasetCount?: number;
  /** Optional class name */
  className?: string;
}
