import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { Input } from './Input';

describe('Input', () => {
  it('associates label and helper text with the input', () => {
    render(
      <Input
        label="Work Email"
        type="email"
        placeholder="name@company.com"
        helperText="We will never share your email."
      />,
    );

    const input = screen.getByLabelText('Work Email');
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('placeholder', 'name@company.com');
    expect(input).toHaveAccessibleDescription('We will never share your email.');
  });

  it('marks input invalid and announces error message', () => {
    render(
      <Input
        label="Password"
        type="password"
        error="Password must be at least 8 characters."
        required
      />,
    );

    const input = screen.getByLabelText(/Password/);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Password must be at least 8 characters.');
    expect(input).toHaveAccessibleDescription('Password must be at least 8 characters.');
  });

  it('supports uncontrolled usage', async () => {
    const user = userEvent.setup();
    render(<Input label="Employee Name" defaultValue="Ada" />);
    const input = screen.getByLabelText('Employee Name') as HTMLInputElement;
    expect(input.value).toBe('Ada');
    await user.type(input, ' Lovelace');
    expect(input.value).toBe('Ada Lovelace');
  });

  it('supports controlled usage', async () => {
    const user = userEvent.setup();
    const onChangeSpy = vi.fn();

    function ControlledWrapper() {
      const [val, setVal] = useState('42');
      return (
        <Input
          label="Age"
          type="number"
          value={val}
          onChange={(e) => {
            onChangeSpy(e.target.value);
            setVal(e.target.value);
          }}
        />
      );
    }

    render(<ControlledWrapper />);
    const input = screen.getByLabelText('Age') as HTMLInputElement;
    expect(input.value).toBe('42');
    await user.clear(input);
    await user.type(input, '99');
    expect(input.value).toBe('99');
    expect(onChangeSpy).toHaveBeenCalled();
  });

  it('respects disabled state', () => {
    render(<Input label="Locked" disabled value="Immutable" onChange={() => {}} />);
    expect(screen.getByLabelText('Locked')).toBeDisabled();
  });
});
