import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from '../Button';

describe('Modal', () => {
  it('does not render when closed', () => {
    render(
      <Modal open={false} onClose={() => {}} title="Hidden Modal">
        Content
      </Modal>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders dialog semantics, header, body, footer, and closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal
        open
        onClose={onClose}
        title="Delete record"
        description="This action cannot be undone."
        footer={<Button onClick={onClose}>Confirm</Button>}
      >
        <p>Are you sure?</p>
      </Modal>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Delete record' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('This action cannot be undone.');
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('traps focus inside modal and restores focus on close', async () => {
    const user = userEvent.setup();

    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <Button onClick={() => setOpen(true)}>Open Dialog</Button>
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            title="Edit Profile"
            footer={
              <>
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setOpen(false)}>Save</Button>
              </>
            }
          >
            <input aria-label="Full Name" defaultValue="Grace Hopper" />
          </Modal>
        </div>
      );
    }

    render(<ModalHarness />);
    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    trigger.focus();
    await user.click(trigger);

    const closeBtn = screen.getByRole('button', { name: 'Close modal' });
    const nameInput = screen.getByLabelText('Full Name');
    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    const saveBtn = screen.getByRole('button', { name: 'Save' });

    expect(closeBtn).toHaveFocus();
    await user.tab();
    expect(nameInput).toHaveFocus();
    await user.tab();
    expect(cancelBtn).toHaveFocus();
    await user.tab();
    expect(saveBtn).toHaveFocus();
    await user.tab();
    expect(closeBtn).toHaveFocus();

    await user.tab({ shift: true });
    expect(saveBtn).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes when clicking backdrop', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Backdrop Test">
        Body
      </Modal>,
    );
    await user.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
