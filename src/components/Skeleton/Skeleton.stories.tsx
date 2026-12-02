import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', maxWidth: '24rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Skeleton variant="circular" width={48} height={48} label="Loading avatar" />
        <div style={{ flex: 1 }}>
          <Skeleton variant="text" lines={2} label="Loading profile" />
        </div>
      </div>
      <Skeleton variant="rectangular" height={96} label="Loading preview panel" />
    </div>
  ),
};
