import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/demo/App';

describe('Demo App Integration', () => {
  it('filters 100K dataset by search and department and resets filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId('footer-total-records')).toHaveTextContent('100,000');
    expect(screen.getByTestId('footer-filtered-records')).toHaveTextContent('100,000');

    const deptSelect = screen.getByLabelText('Department');
    await user.selectOptions(deptSelect, 'Engineering');

    const filteredText = screen.getByTestId('footer-filtered-records').textContent ?? '';
    expect(filteredText).not.toContain('100,000');

    const searchInput = screen.getByLabelText('Search employees');
    await user.type(searchInput, 'EMP-000');

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByTestId('footer-filtered-records')).toHaveTextContent('100,000');
  });

  it('toggles light and dark theme', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
