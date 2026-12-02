import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Select, type SelectOption } from './Select';

const OPTIONS: SelectOption[] = [
  { value: 'eng', label: 'Engineering' },
  { value: 'design', label: 'Design' },
  { value: 'product', label: 'Product' },
  { value: 'archived', label: 'Legacy Ops (Disabled)', disabled: true },
];

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    label: 'Department',
    options: OPTIONS,
    placeholder: 'Choose department',
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {};

export const ErrorAndDisabled: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', maxWidth: '20rem' }}>
      <Select
        label="Required Department"
        options={OPTIONS}
        placeholder="Select..."
        error="Department selection is required."
      />
      <Select label="Locked Department" options={OPTIONS} defaultValue="eng" disabled />
      <Select label="Empty Options" options={[]} emptyMessage="No departments available" />
    </div>
  ),
};

function InteractiveSelectDemo() {
  const [val, setVal] = useState('eng');
  return (
    <Select
      label="Controlled Select"
      options={OPTIONS}
      value={val}
      onValueChange={setVal}
      helperText={`Current value: ${val}`}
    />
  );
}

export const Interactive: Story = {
  render: () => <InteractiveSelectDemo />,
};
