import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from './Toast';

function ToastTrigger() {
  const { toast, dismissAll } = useToast();
  return (
    <div>
      <button
        type="button"
        onClick={() => toast({ title: 'Saved', description: 'Record updated.', variant: 'success' })}
      >
        Show Success
      </button>
      <button
        type="button"
        onClick={() => toast({ title: 'Failed', variant: 'error', duration: 0 })}
      >
        Show Error
      </button>
      <button
        type="button"
        onClick={() => toast({ title: 'Notice', variant: 'info', duration: 1000 })}
      >
        Show Auto
      </button>
      <button type="button" onClick={dismissAll}>
        Clear All
      </button>
    </div>
  );
}

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders multiple toasts with accessible roles and manual dismissal', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Show Success' }));
    await user.click(screen.getByRole('button', { name: 'Show Error' }));

    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');

    await user.click(screen.getByRole('button', { name: 'Dismiss Saved' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear All' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('auto-dismisses toast after configured duration', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider defaultDuration={1000}>
        <ToastTrigger />
      </ToastProvider>,
    );

    act(() => {
      screen.getByRole('button', { name: 'Show Auto' }).click();
    });
    expect(screen.getByRole('status')).toHaveTextContent('Notice');

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('caps simultaneous toasts to maxToasts', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider maxToasts={2} defaultDuration={0}>
        <ToastTrigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Show Success' }));
    await user.click(screen.getByRole('button', { name: 'Show Success' }));
    await user.click(screen.getByRole('button', { name: 'Show Error' }));

    const allToasts = [
      ...screen.queryAllByRole('status'),
      ...screen.queryAllByRole('alert'),
    ];
    expect(allToasts).toHaveLength(2);
  });
});
