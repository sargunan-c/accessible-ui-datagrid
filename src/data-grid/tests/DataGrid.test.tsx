import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  DataGrid,
  EMPLOYEE_COLUMNS,
  generateEmployeeDataset,
  type EmployeeRecord,
} from '../index';

const DATASET_100K = generateEmployeeDataset(100_000, 202601);
const SMALL_DATASET = DATASET_100K.slice(0, 50);

describe('DataGrid', () => {
  it('generates 100,000 deterministic records with unique stable IDs', () => {
    const secondRun = generateEmployeeDataset(100_000, 202601);
    expect(DATASET_100K).toHaveLength(100_000);
    expect(DATASET_100K[0]).toEqual(secondRun[0]);
    expect(DATASET_100K[99_999]).toEqual(secondRun[99_999]);
    expect(DATASET_100K[0]?.id).toBe('EMP-000001');
    expect(DATASET_100K[99_999]?.id).toBe('EMP-100000');
  });

  it('virtualizes 100,000 rows without mounting 100,000 DOM rows', () => {
    render(
      <DataGrid<EmployeeRecord>
        data={DATASET_100K}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
        height={400}
        rowHeight={40}
        overscan={5}
      />,
    );

    const grid = screen.getByRole('grid', { name: 'Enterprise Data Grid' });
    expect(grid).toHaveAttribute('aria-rowcount', '100001');
    expect(grid).toHaveAttribute('aria-colcount', '11');

    const body = screen.getByTestId('grid-body');
    const mountedRows = within(body).getAllByRole('row');
    expect(mountedRows.length).toBeGreaterThan(5);
    expect(mountedRows.length).toBeLessThan(35);
    expect(screen.getByTestId('footer-total-records')).toHaveTextContent('100,000');
  });

  it('sorts columns and updates aria-sort and live region announcements', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid<EmployeeRecord>
        data={SMALL_DATASET}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
      />,
    );

    const sortBtn = screen.getByRole('button', { name: 'Sort by Employee Name' });
    const headerCell = sortBtn.closest('[role="columnheader"]')!;
    expect(headerCell).toHaveAttribute('aria-sort', 'none');

    await user.click(sortBtn);
    expect(headerCell).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getByTestId('grid-live-region')).toHaveTextContent(
      'Sorted by Employee Name, ascending',
    );

    await user.click(sortBtn);
    expect(headerCell).toHaveAttribute('aria-sort', 'descending');
    expect(screen.getByTestId('grid-live-region')).toHaveTextContent(
      'Sorted by Employee Name, descending',
    );

    await user.click(sortBtn);
    expect(headerCell).toHaveAttribute('aria-sort', 'none');
  });

  it('supports keyboard and pointer column resizing with min/max bounds', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid<EmployeeRecord>
        data={SMALL_DATASET}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
      />,
    );

    const resizeBtn = screen.getByRole('button', { name: 'Resize Employee Name column' });
    const header = resizeBtn.closest('[role="columnheader"]') as HTMLElement;
    const initialWidth = parseInt(header.style.width, 10);

    resizeBtn.focus();
    await user.keyboard('{ArrowRight}');
    expect(parseInt(header.style.width, 10)).toBe(initialWidth + 16);

    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(parseInt(header.style.width, 10)).toBe(initialWidth + 16 - 40);

    // Clamp at minWidth (130)
    for (let i = 0; i < 10; i++) {
      await user.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    }
    expect(parseInt(header.style.width, 10)).toBe(130);
  });

  it('supports left pinning, right pinning, and unpinning', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid<EmployeeRecord>
        data={SMALL_DATASET}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Pin Department left' }));
    const deptHeaderLeft = screen
      .getByRole('button', { name: 'Sort by Department' })
      .closest('[role="columnheader"]')!;
    expect(deptHeaderLeft).toHaveAttribute('data-pinned', 'left');

    await user.click(screen.getByRole('button', { name: 'Pin Salary right' }));
    const salaryHeaderRight = screen
      .getByRole('button', { name: 'Sort by Salary' })
      .closest('[role="columnheader"]')!;
    expect(salaryHeaderRight).toHaveAttribute('data-pinned', 'right');

    await user.click(screen.getByRole('button', { name: 'Unpin Department' }));
    expect(deptHeaderLeft).not.toHaveAttribute('data-pinned');
  });

  it('supports single selection, multi-selection, and shift-click range selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    const { rerender } = render(
      <DataGrid<EmployeeRecord>
        data={SMALL_DATASET}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
        selectionMode="single"
        onSelectionChange={onSelectionChange}
      />,
    );

    await user.click(screen.getByRole('checkbox', { name: 'Select row EMP-000001' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['EMP-000001']);

    await user.click(screen.getByRole('checkbox', { name: 'Select row EMP-000002' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['EMP-000002']);

    rerender(
      <DataGrid<EmployeeRecord>
        data={SMALL_DATASET}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );

    const row1Checkbox = screen.getByRole('checkbox', { name: 'Select row EMP-000001' });
    const row4Checkbox = screen.getByRole('checkbox', { name: 'Select row EMP-000004' });

    await user.click(row1Checkbox);
    fireEvent.click(row4Checkbox, { shiftKey: true });

    const lastCall = onSelectionChange.mock.calls.at(-1)?.[0] as string[];
    expect(lastCall).toEqual(
      expect.arrayContaining(['EMP-000001', 'EMP-000002', 'EMP-000003', 'EMP-000004']),
    );
  });

  it('supports roving tabindex and keyboard navigation across cells', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid<EmployeeRecord>
        data={SMALL_DATASET}
        columns={EMPLOYEE_COLUMNS}
        getRowId={(r) => r.id}
        height={400}
        rowHeight={40}
      />,
    );

    const grid = screen.getByRole('grid');
    const firstCell = grid.querySelector<HTMLElement>('[data-row-index="0"][data-col-index="0"]')!;
    expect(firstCell).toHaveAttribute('tabindex', '0');

    firstCell.focus();
    await user.keyboard('{ArrowRight}');
    const cell01 = grid.querySelector<HTMLElement>('[data-row-index="0"][data-col-index="1"]')!;
    expect(cell01).toHaveAttribute('tabindex', '0');
    expect(firstCell).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{ArrowDown}');
    const cell11 = grid.querySelector<HTMLElement>('[data-row-index="1"][data-col-index="1"]')!;
    expect(cell11).toHaveAttribute('tabindex', '0');

    await user.keyboard('{End}');
    const cell1Last = grid.querySelector<HTMLElement>('[data-row-index="1"][data-col-index="10"]')!;
    expect(cell1Last).toHaveAttribute('tabindex', '0');

    await user.keyboard('{Home}');
    const cell1First = grid.querySelector<HTMLElement>('[data-row-index="1"][data-col-index="0"]')!;
    expect(cell1First).toHaveAttribute('tabindex', '0');

    await user.keyboard(' ');
    expect(screen.getByTestId('footer-selected-rows')).toHaveTextContent('Selected: 1');
  });
});
