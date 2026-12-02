import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Table, type TableColumn } from './Table';

interface UserRecord {
  id: string;
  name: string;
  role: string;
  score: number;
}

const ROWS: UserRecord[] = [
  { id: 'u1', name: 'Clara Oswald', role: 'Architect', score: 92 },
  { id: 'u2', name: 'Alan Turing', role: 'Researcher', score: 99 },
  { id: 'u3', name: 'Ada Lovelace', role: 'Engineer', score: 96 },
];

const COLUMNS: TableColumn<UserRecord>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  {
    id: 'score',
    header: 'Score',
    accessorKey: 'score',
    sortable: true,
    align: 'right',
    cell: (row) => `${row.score}%`,
  },
];

describe('Table<T>', () => {
  it('renders caption, headers, and custom cell formatting', () => {
    render(
      <Table<UserRecord>
        data={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        caption="Team Roster"
      />,
    );

    expect(screen.getByRole('table', { name: 'Team Roster' })).toBeInTheDocument();
    expect(screen.getByText('99%')).toBeInTheDocument();
  });

  it('cycles through ascending, descending, and unsorted states', async () => {
    const user = userEvent.setup();
    render(
      <Table<UserRecord>
        data={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        caption="Sorted Roster"
      />,
    );

    const nameSortBtn = screen.getByRole('button', { name: 'Name' });
    const nameHeader = nameSortBtn.closest('th')!;
    expect(nameHeader).toHaveAttribute('aria-sort', 'none');

    await user.click(nameSortBtn);
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    let bodyRows = screen.getAllByRole('row').slice(1);
    expect(within(bodyRows[0]!).getByText('Ada Lovelace')).toBeInTheDocument();

    await user.click(nameSortBtn);
    expect(nameHeader).toHaveAttribute('aria-sort', 'descending');
    bodyRows = screen.getAllByRole('row').slice(1);
    expect(within(bodyRows[0]!).getByText('Clara Oswald')).toBeInTheDocument();

    await user.click(nameSortBtn);
    expect(nameHeader).toHaveAttribute('aria-sort', 'none');
    bodyRows = screen.getAllByRole('row').slice(1);
    expect(within(bodyRows[0]!).getByText('Clara Oswald')).toBeInTheDocument();
  });

  it('supports row selection and select-all', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <Table<UserRecord>
        data={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    );

    const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
    await user.click(selectAll);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['u1', 'u2', 'u3']);

    await user.click(screen.getByRole('checkbox', { name: 'Select row u2' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['u1', 'u3']);
  });

  it('renders empty state and loading state', () => {
    const { rerender } = render(
      <Table<UserRecord>
        data={[]}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        emptyMessage="No team members yet"
      />,
    );
    expect(screen.getByText('No team members yet')).toBeInTheDocument();

    rerender(
      <Table<UserRecord>
        data={[]}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        loading
        loadingRowCount={3}
      />,
    );
    expect(screen.getAllByRole('status').length).toBeGreaterThanOrEqual(3);
  });
});
