import type { Meta, StoryObj } from '@storybook/react';
import { DataGrid } from './components/DataGrid';
import { EMPLOYEE_COLUMNS } from './columns/employeeColumns';
import { generateEmployeeDataset, getDefaultEmployeeDataset } from './utils/dataset';
import type { EmployeeRecord } from './types/grid.types';

const SAMPLE_500 = generateEmployeeDataset(500, 202601);

const meta: Meta<typeof DataGrid<EmployeeRecord>> = {
  title: 'Data Grid/DataGrid',
  component: DataGrid,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof DataGrid<EmployeeRecord>>;

export const Default: Story = {
  render: () => (
    <DataGrid<EmployeeRecord>
      data={SAMPLE_500}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      height={440}
    />
  ),
};

export const HundredKRecords: Story = {
  name: '100K Records',
  render: () => (
    <DataGrid<EmployeeRecord>
      data={getDefaultEmployeeDataset()}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      height={520}
    />
  ),
};

export const Sorted: Story = {
  render: () => (
    <DataGrid<EmployeeRecord>
      data={SAMPLE_500}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      defaultSorting={[{ id: 'salary', desc: true }]}
      height={440}
    />
  ),
};

export const Selected: Story = {
  render: () => (
    <DataGrid<EmployeeRecord>
      data={SAMPLE_500}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      defaultSelectedRowIds={['EMP-000001', 'EMP-000003', 'EMP-000004']}
      height={440}
    />
  ),
};

export const PinnedColumns: Story = {
  render: () => (
    <DataGrid<EmployeeRecord>
      data={SAMPLE_500}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      defaultColumnPinning={{
        left: ['__select__', 'employeeName'],
        right: ['salary'],
      }}
      height={440}
    />
  ),
};

export const KeyboardNavigation: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontSize: '0.875rem' }}>
        Tab into the grid and use Arrow keys, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown,
        and Space/Enter to navigate and select rows.
      </p>
      <DataGrid<EmployeeRecord>
        data={SAMPLE_500}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
        height={380}
      />
    </div>
  ),
};

export const LoadingState: Story = {
  render: () => (
    <DataGrid<EmployeeRecord>
      data={[]}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      loading
      height={380}
    />
  ),
};

export const EmptyState: Story = {
  render: () => (
    <DataGrid<EmployeeRecord>
      data={[]}
      columns={EMPLOYEE_COLUMNS}
      getRowId={(r) => r.id}
      emptyMessage="No employees match the active filters."
      height={320}
    />
  ),
};
