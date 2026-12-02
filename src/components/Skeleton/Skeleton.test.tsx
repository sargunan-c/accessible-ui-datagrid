import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders accessible loading semantics', () => {
    render(<Skeleton variant="rectangular" width={200} height={80} label="Loading chart" />);
    const status = screen.getByRole('status', { name: 'Loading chart' });
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(status).toHaveStyle({ width: '200px', height: '80px' });
  });

  it('renders circular variant', () => {
    render(<Skeleton variant="circular" width={40} height={40} />);
    const status = screen.getByRole('status');
    expect(status).toHaveStyle({ width: '40px', height: '40px' });
  });

  it('renders multi-line text skeletons', () => {
    const { container } = render(<Skeleton variant="text" lines={3} label="Loading paragraph" />);
    const status = screen.getByRole('status', { name: 'Loading paragraph' });
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(3);
  });
});
