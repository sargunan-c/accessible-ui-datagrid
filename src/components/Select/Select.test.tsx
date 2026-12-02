import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { Select, type SelectOption } from './Select';

const OPTIONS: SelectOption[] = [
  { value: 'eng', label: 'Engineering' },
  { value: 'design', label: 'Design' },
  { value: 'legal', label: 'Legal', disabled: true },
];

describe('Select', () => {
  it('renders native select with accessible label and options', () => {
    render(<Select label="Department" options={OPTIONS} placeholder="Select department" />);
    const select = screen.getByLabelText('Department');
    expect(select.tagName).toBe('SELECT');
    expect(screen.getByRole('option', { name: 'Engineering' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Legal' })).toBeDisabled();
  });

  it('supports uncontrolled selection', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select
        label="Department"
        options={OPTIONS}
        defaultValue="eng"
        onValueChange={onValueChange}
      />,
    );

    const select = screen.getByLabelText('Department') as HTMLSelectElement;
    expect(select.value).toBe('eng');
    await user.selectOptions(select, 'design');
    expect(select.value).toBe('design');
    expect(onValueChange).toHaveBeenCalledWith('design');
  });

  it('supports controlled selection', async () => {
    const user = userEvent.setup();

    function ControlledSelect() {
      const [val, setVal] = useState('eng');
      return <Select label="Team" options={OPTIONS} value={val} onValueChange={setVal} />;
    }

    render(<ControlledSelect />);
    const select = screen.getByLabelText('Team') as HTMLSelectElement;
    await user.selectOptions(select, 'design');
    expect(select.value).toBe('design');
  });

  it('renders accessible empty state when options are empty', () => {
    render(<Select label="Empty Select" options={[]} emptyMessage="No departments found" />);
    const select = screen.getByLabelText('Empty Select');
    expect(select).toBeDisabled();
    expect(select).toHaveAccessibleDescription('No departments found');
  });

  it('renders error state with aria-invalid', () => {
    render(<Select label="Role" options={OPTIONS} error="Selection required" />);
    const select = screen.getByLabelText('Role');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Selection required');
  });
});
