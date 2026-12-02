import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  tags: ['autodocs'],
  args: {
    label: 'Work Email',
    type: 'email',
    placeholder: 'ada@enterprise.io',
    helperText: 'Use your corporate email address.',
    disabled: false,
    required: false,
  },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', maxWidth: '24rem' }}>
      <Input label="Full Name" type="text" placeholder="Ada Lovelace" />
      <Input label="Email" type="email" placeholder="ada@enterprise.io" />
      <Input label="Password" type="password" defaultValue="secret123" />
      <Input label="Employee ID" type="number" defaultValue="1042" />
    </div>
  ),
};

export const ErrorState: Story = {
  args: {
    label: 'Password',
    type: 'password',
    required: true,
    error: 'Password must be at least 12 characters.',
  },
};

export const DisabledState: Story = {
  args: {
    label: 'Organization ID',
    defaultValue: 'ORG-9910',
    disabled: true,
  },
};

function InteractiveInputDemo() {
  const [value, setValue] = useState('');
  const error =
    value.length > 0 && !value.includes('@')
      ? 'Please enter a valid email address.'
      : undefined;
  return (
    <Input
      label="Controlled Email"
      type="email"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      error={error}
      helperText="Live validation triggers when @ is missing."
    />
  );
}

export const Interactive: Story = {
  render: () => <InteractiveInputDemo />,
};
