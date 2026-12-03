import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
  DataGrid,
  EMPLOYEE_COLUMNS,
  GridToolbar,
  getDefaultEmployeeDataset,
  type ColumnVisibilityOption,
  type EmployeeRecord,
  type GridSelectionMode,
} from '../data-grid';
import { Select } from '../components/Select';
import styles from './App.module.css';

const SELECTION_MODE_OPTIONS = [
  { value: 'multiple', label: 'Multi-select' },
  { value: 'single', label: 'Single-select' },
];

export function DataGridDemo() {
  const fullDataset = useMemo(() => getDefaultEmployeeDataset(), []);

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [selectionMode, setSelectionMode] = useState<GridSelectionMode>('multiple');
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({});

  const filteredData = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    if (!query && !department && !status) {
      return fullDataset;
    }

    const result: EmployeeRecord[] = [];
    for (let i = 0; i < fullDataset.length; i++) {
      const row = fullDataset[i]!;
      if (department && row.department !== department) continue;
      if (status && row.status !== status) continue;
      if (
        query &&
        !row.employeeName.toLowerCase().includes(query) &&
        !row.email.toLowerCase().includes(query) &&
        !row.jobTitle.toLowerCase().includes(query) &&
        !row.id.toLowerCase().includes(query)
      ) {
        continue;
      }
      result.push(row);
    }
    return result;
  }, [department, deferredSearch, fullDataset, status]);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setDepartment('');
    setStatus('');
  }, []);

  const handleSelectAllFiltered = useCallback(() => {
    if (selectionMode !== 'multiple') return;
    setSelectedRowIds(filteredData.map((r) => r.id));
  }, [filteredData, selectionMode]);

  const handleClearSelection = useCallback(() => {
    setSelectedRowIds([]);
  }, []);

  const handleToggleColumnVisibility = useCallback((columnId: string) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [columnId]: prev[columnId] === false,
    }));
  }, []);

  const columnOptions = useMemo<ColumnVisibilityOption[]>(
    () =>
      EMPLOYEE_COLUMNS.map((col) => {
        const id = col.id ?? '';
        return {
          id,
          label: typeof col.header === 'string' ? col.header : id,
          visible: columnVisibility[id] !== false,
        };
      }),
    [columnVisibility],
  );

  const getRowId = useCallback((row: EmployeeRecord) => row.id, []);

  return (
    <section id="data-grid" className={styles.section} aria-labelledby="grid-section-title">
      <div className={styles.sectionHeader}>
        <div>
          <h2 id="grid-section-title" className={styles.sectionTitle}>
            Enterprise Virtualized Data Grid (100,000 Records)
          </h2>
          <p className={styles.sectionSubtitle}>
            Row virtualization with TanStack Virtual, sorting, column resizing, left/right
            pinning, range selection, and roving-tabindex keyboard navigation.
          </p>
        </div>

        <div className={styles.rowGroup}>
          <Select
            label="Selection mode"
            options={SELECTION_MODE_OPTIONS}
            value={selectionMode}
            onValueChange={(val) => {
              const mode = val as GridSelectionMode;
              setSelectionMode(mode);
              if (mode === 'single' && selectedRowIds.length > 1) {
                setSelectedRowIds(selectedRowIds.slice(0, 1));
              }
            }}
            size="sm"
          />
        </div>
      </div>

      <div className={styles.gridShell}>
        <GridToolbar
          search={search}
          onSearchChange={setSearch}
          department={department}
          onDepartmentChange={setDepartment}
          status={status}
          onStatusChange={setStatus}
          onResetFilters={handleResetFilters}
          selectedCount={selectedRowIds.length}
          onClearSelection={handleClearSelection}
          onSelectAllDataset={
            selectionMode === 'multiple' ? handleSelectAllFiltered : undefined
          }
          filteredCount={filteredData.length}
          columns={columnOptions}
          onToggleColumnVisibility={handleToggleColumnVisibility}
        />

        <DataGrid<EmployeeRecord>
          data={filteredData}
          columns={EMPLOYEE_COLUMNS}
          getRowId={getRowId}
          totalDatasetCount={fullDataset.length}
          selectionMode={selectionMode}
          selectedRowIds={selectedRowIds}
          onSelectionChange={setSelectedRowIds}
          columnVisibility={columnVisibility}
          onColumnVisibilityChange={setColumnVisibility}
          ariaLabel="Employee Directory 100K Data Grid"
          height={520}
          rowHeight={40}
          overscan={4}
        />
      </div>
    </section>
  );
}
