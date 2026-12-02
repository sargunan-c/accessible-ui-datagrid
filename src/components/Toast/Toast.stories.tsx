import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button';
import { Toast, ToastProvider, useToast } from './Toast';

const meta: Meta<typeof Toast> = {
  title: 'Components/Toast',
  component: Toast,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Toast>;

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '24rem' }}>
      <Toast
        toast={{ id: '1', title: 'Changes saved', description: 'Record updated.', variant: 'success' }}
        onDismiss={() => {}}
      />
      <Toast
        toast={{ id: '2', title: 'Validation failed', description: 'Check required fields.', variant: 'error' }}
        onDismiss={() => {}}
      />
      <Toast
        toast={{ id: '3', title: 'Storage at 85%', variant: 'warning' }}
        onDismiss={() => {}}
      />
      <Toast
        toast={{ id: '4', title: 'Sync scheduled', variant: 'info' }}
        onDismiss={() => {}}
      />
    </div>
  ),
};

function ToastDemoInner() {
  const { toast, dismissAll } = useToast();
  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      <Button onClick={() => toast({ title: 'Saved!', variant: 'success' })}>
        Trigger Success
      </Button>
      <Button variant="danger" onClick={() => toast({ title: 'Error!', variant: 'error' })}>
        Trigger Error
      </Button>
      <Button variant="secondary" onClick={dismissAll}>
        Dismiss All
      </Button>
    </div>
  );
}

export const InteractiveQueue: Story = {
  render: () => (
    <ToastProvider>
      <ToastDemoInner />
    </ToastProvider>
  ),
};
