import type { ColumnDef, Row } from '@tanstack/react-table';
import type { EmployeeRecord, EmploymentStatus } from '../types/grid.types';
import { cn } from '../../utils/cn';
import styles from '../styles/DataGrid.module.css';

function fastStringSort(
  rowA: Row<EmployeeRecord>,
  rowB: Row<EmployeeRecord>,
  columnId: string,
): number {
  const key = columnId as keyof EmployeeRecord;
  const a = rowA.original[key];
  const b = rowB.original[key];
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function getStatusClass(status: EmploymentStatus): string | undefined {
  switch (status) {
    case 'Active':
      return styles.statusActive;
    case 'Remote':
      return styles.statusRemote;
    case 'On Leave':
      return styles.statusOnLeave;
    case 'Contract':
      return styles.statusContract;
  }
}

export const EMPLOYEE_COLUMNS: ColumnDef<EmployeeRecord, unknown>[] = [
  {
    id: 'id',
    accessorKey: 'id',
    header: 'ID',
    size: 130,
    minSize: 96,
    maxSize: 220,
    sortingFn: fastStringSort,
    meta: { minWidth: 96, maxWidth: 220, align: 'left' },
  },
  {
    id: 'employeeName',
    accessorKey: 'employeeName',
    header: 'Employee Name',
    size: 210,
    minSize: 130,
    maxSize: 380,
    sortingFn: fastStringSort,
    meta: { minWidth: 130, maxWidth: 380, align: 'left' },
  },
  {
    id: 'email',
    accessorKey: 'email',
    header: 'Email',
    size: 260,
    minSize: 160,
    maxSize: 440,
    sortingFn: fastStringSort,
    meta: { minWidth: 160, maxWidth: 440, align: 'left' },
  },
  {
    id: 'department',
    accessorKey: 'department',
    header: 'Department',
    size: 175,
    minSize: 120,
    maxSize: 260,
    sortingFn: fastStringSort,
    meta: { minWidth: 120, maxWidth: 260, align: 'left' },
  },
  {
    id: 'jobTitle',
    accessorKey: 'jobTitle',
    header: 'Job Title',
    size: 220,
    minSize: 140,
    maxSize: 360,
    sortingFn: fastStringSort,
    meta: { minWidth: 140, maxWidth: 360, align: 'left' },
  },
  {
    id: 'location',
    accessorKey: 'location',
    header: 'Location',
    size: 175,
    minSize: 120,
    maxSize: 300,
    sortingFn: fastStringSort,
    meta: { minWidth: 120, maxWidth: 300, align: 'left' },
  },
  {
    id: 'salary',
    accessorKey: 'salary',
    header: 'Salary',
    size: 155,
    minSize: 110,
    maxSize: 220,
    sortingFn: 'basic',
    meta: { minWidth: 110, maxWidth: 220, align: 'right', isNumeric: true },
    cell: (info) => CURRENCY_FORMATTER.format(info.getValue<number>()),
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Status',
    size: 135,
    minSize: 105,
    maxSize: 220,
    sortingFn: fastStringSort,
    meta: { minWidth: 105, maxWidth: 220, align: 'left' },
    cell: (info) => {
      const value = info.getValue<EmploymentStatus>();
      return (
        <span className={cn(styles.statusPill, getStatusClass(value))}>
          {value}
        </span>
      );
    },
  },
  {
    id: 'joiningDate',
    accessorKey: 'joiningDate',
    header: 'Joining Date',
    size: 140,
    minSize: 110,
    maxSize: 220,
    sortingFn: fastStringSort,
    meta: { minWidth: 110, maxWidth: 220, align: 'left' },
  },
  {
    id: 'performanceScore',
    accessorKey: 'performanceScore',
    header: 'Score',
    size: 115,
    minSize: 90,
    maxSize: 180,
    sortingFn: 'basic',
    meta: { minWidth: 90, maxWidth: 180, align: 'right', isNumeric: true },
    cell: (info) => info.getValue<number>().toFixed(1),
  },
];
