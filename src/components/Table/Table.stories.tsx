import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Table, type TableColumn } from './Table';

interface DemoRow {
  id: string;
  name: string;
  department: string;
  salary: number;
}

const DATA: DemoRow[] = [
  { id: '1', name: 'Ada Lovelace', department: 'Engineering', salary: 210000 },
  { id: '2', name: 'Alan Turing', department: 'Security', salary: 225000 },
  { id: '3', name: 'Grace Hopper', department: 'Engineering', salary: 240000 },
  { id: '4', name: 'Katherine Johnson', department: 'Finance', salary: 198000 },
];

const COLUMNS: TableColumn<DemoRow>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'department', header: 'Department', accessorKey: 'department', sortable: true },
  {
    id: 'salary',
    header: 'Salary',
    accessorKey: 'salary',
    sortable: true,
    align: 'right',
    cell: (row) => `$${row.salary.toLocaleString('en-US')}`,
  },
];

const meta: Meta<typeof Table<DemoRow>> = {
  title: 'Components/Table',
  component: Table,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Table<DemoRow>>;

function InteractiveTableDemo() {
  const [selected, setSelected] = useState<string[]>(['1']);
  return (
    <Table<DemoRow>
      data={DATA}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      caption="Leadership Directory"
      selectable
      selectedRowIds={selected}
      onSelectionChange={setSelected}
    />
  );
}

export const Interactive: Story = {
  render: () => <InteractiveTableDemo />,
};

export const Loading: Story = {
  render: () => (
    <Table<DemoRow>
      data={[]}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      loading
      loadingRowCount={4}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <Table<DemoRow>
      data={[]}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      emptyMessage="No records match your criteria."
    />
  ),
};
