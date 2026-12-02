import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select, type SelectOption } from '../../components/Select';
import { DEPARTMENTS, EMPLOYMENT_STATUSES } from '../utils/dataset';
import styles from '../styles/DataGrid.module.css';

export interface ColumnVisibilityOption {
  id: string;
  label: string;
  visible: boolean;
}

export interface GridToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  onResetFilters: () => void;
  selectedCount: number;
  onClearSelection?: () => void;
  onSelectAllDataset?: () => void;
  filteredCount: number;
  columns: readonly ColumnVisibilityOption[];
  onToggleColumnVisibility: (columnId: string) => void;
}

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { value: '', label: 'All Departments' },
  ...DEPARTMENTS.map((dept) => ({ value: dept, label: dept })),
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: '', label: 'All Statuses' },
  ...EMPLOYMENT_STATUSES.map((status) => ({ value: status, label: status })),
];

export function GridToolbar({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  status,
  onStatusChange,
  onResetFilters,
  selectedCount,
  onClearSelection,
  onSelectAllDataset,
  filteredCount,
  columns,
  onToggleColumnVisibility,
}: GridToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuWrapperRef.current &&
        !menuWrapperRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const hasActiveFilters = Boolean(search || department || status);

  return (
    <div className={styles.toolbar} role="region" aria-label="Grid toolbar">
      <div className={styles.toolbarFilters}>
        <div className={styles.searchField}>
          <Input
            label="Search employees"
            placeholder="Search name, email, title, or ID..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            size="sm"
            fullWidth
          />
        </div>

        <div className={styles.filterSelect}>
          <Select
            label="Department"
            options={DEPARTMENT_OPTIONS}
            value={department}
            onValueChange={onDepartmentChange}
            size="sm"
            fullWidth
          />
        </div>

        <div className={styles.filterSelect}>
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={status}
            onValueChange={onStatusChange}
            size="sm"
            fullWidth
          />
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
        >
          Reset filters
        </Button>
      </div>

      <div className={styles.toolbarActions}>
        <span className={styles.selectionBadge} data-testid="selected-count-badge">
          {selectedCount.toLocaleString('en-US')} selected
        </span>

        {selectedCount > 0 && onClearSelection && (
          <Button variant="ghost" size="sm" onClick={onClearSelection}>
            Clear selection
          </Button>
        )}

        {onSelectAllDataset && filteredCount > 0 && (
          <Button variant="outline" size="sm" onClick={onSelectAllDataset}>
            Select all ({filteredCount.toLocaleString('en-US')})
          </Button>
        )}

        <div className={styles.columnMenuWrapper} ref={menuWrapperRef}>
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={menuOpen}
            aria-haspopup="true"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            Columns
          </Button>

          {menuOpen && (
            <div className={styles.columnMenu} role="group" aria-label="Toggle column visibility">
              <div className={styles.columnMenuTitle}>Visible columns</div>
              {columns.map((col) => (
                <label key={col.id} className={styles.columnOption}>
                  <input
                    type="checkbox"
                    checked={col.visible}
                    onChange={() => onToggleColumnVisibility(col.id)}
                  />
                  <span>{col.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
