import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from './Modal';

const meta: Meta<typeof Modal> = {
  title: 'Components/Modal',
  component: Modal,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Modal>;

function InteractiveModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Modal</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit Employee Record"
        description="Changes apply immediately to the active workspace."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </>
        }
      >
        <Input label="Employee Name" defaultValue="Ada Lovelace" fullWidth />
      </Modal>
    </>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveModalDemo />,
};

export const DefaultOpen: Story = {
  render: () => (
    <Modal
      open
      onClose={() => {}}
      title="Confirm Archival"
      description="Archived records remain available in audit logs."
      footer={<Button variant="danger">Archive</Button>}
    >
      <p style={{ margin: 0 }}>Are you sure you want to archive this workspace?</p>
    </Modal>
  ),
};
