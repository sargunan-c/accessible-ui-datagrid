import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('shows on hover and hides on unhover', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Export selected rows" placement="bottom">
        <button type="button">Export</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Export' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.hover(trigger);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Export selected rows');
    expect(trigger).toHaveAccessibleDescription('Export selected rows');

    await user.unhover(trigger);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('shows on keyboard focus and dismisses on Escape', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Keyboard shortcut: Ctrl+S">
        <button type="button">Save</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Save' });
    await user.tab();
    expect(trigger).toHaveFocus();
    expect(screen.getByRole('tooltip')).toHaveTextContent('Keyboard shortcut: Ctrl+S');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Hidden" disabled>
        <button type="button">Disabled Tip</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button', { name: 'Disabled Tip' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
