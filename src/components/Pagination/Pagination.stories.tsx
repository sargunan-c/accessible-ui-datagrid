import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Pagination } from './Pagination';

const meta: Meta<typeof Pagination> = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Pagination>;

function InteractivePaginationDemo() {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(25);
  return (
    <Pagination
      page={page}
      totalItems={500}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={(next) => {
        setPageSize(next);
        setPage(1);
      }}
    />
  );
}

export const Interactive: Story = {
  render: () => <InteractivePaginationDemo />,
};

export const Disabled: Story = {
  args: {
    page: 1,
    totalItems: 100,
    pageSize: 10,
    disabled: true,
    onPageChange: () => {},
  },
};
