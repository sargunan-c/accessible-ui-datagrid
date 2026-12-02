import { useId } from 'react';
import { cn } from '../../utils/cn';
import styles from './Pagination.module.css';

export interface PaginationProps {
  /** Current 1-based page number */
  page: number;
  /** Total number of records */
  totalItems: number;
  /** Records per page */
  pageSize: number;
  /** Callback when page changes */
  onPageChange: (nextPage: number) => void;
  /** Optional callback when page size changes */
  onPageSizeChange?: (nextPageSize: number) => void;
  /** Available page size options */
  pageSizeOptions?: number[];
  /** Number of sibling page buttons shown on each side of current page */
  siblingCount?: number;
  /** Disables all pagination controls */
  disabled?: boolean;
  /** Accessible navigation label */
  ariaLabel?: string;
  className?: string;
}

type PageToken = number | 'ellipsis-start' | 'ellipsis-end';

function buildPageRange(currentPage: number, totalPages: number, siblingCount: number): PageToken[] {
  const totalSlots = siblingCount * 2 + 5;
  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + siblingCount * 2;
    const leftRange = Array.from({ length: leftCount }, (_, index) => index + 1);
    return [...leftRange, 'ellipsis-end', totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + siblingCount * 2;
    const start = totalPages - rightCount + 1;
    const rightRange = Array.from({ length: rightCount }, (_, index) => start + index);
    return [1, 'ellipsis-start', ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, index) => leftSibling + index,
  );
  return [1, 'ellipsis-start', ...middleRange, 'ellipsis-end', totalPages];
}

export function Pagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  siblingCount = 1,
  disabled = false,
  ariaLabel = 'Pagination',
  className,
}: PaginationProps) {
  const pageSizeId = useId();
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const tokens = buildPageRange(currentPage, totalPages, siblingCount);

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  return (
    <nav aria-label={ariaLabel} className={cn(styles.pagination, className)}>
      <div className={styles.summary}>
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
        <strong>{totalItems}</strong>
      </div>

      <div className={styles.controls}>
        {onPageSizeChange && (
          <div className={styles.pageSizeGroup}>
            <label htmlFor={pageSizeId} className={styles.pageSizeLabel}>
              Rows per page
            </label>
            <select
              id={pageSizeId}
              className={styles.pageSizeSelect}
              value={pageSize}
              disabled={disabled}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}

        <ul className={styles.pageList}>
          <li>
            <button
              type="button"
              className={styles.pageButton}
              disabled={disabled || currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              aria-label="Previous page"
            >
              Previous
            </button>
          </li>

          {tokens.map((token) => {
            if (token === 'ellipsis-start' || token === 'ellipsis-end') {
              return (
                <li key={token} aria-hidden="true" className={styles.ellipsis}>
                  …
                </li>
              );
            }

            const isActive = token === currentPage;
            return (
              <li key={token}>
                <button
                  type="button"
                  className={cn(styles.pageButton, isActive && styles.active)}
                  disabled={disabled}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`Page ${token}`}
                  onClick={() => onPageChange(token)}
                >
                  {token}
                </button>
              </li>
            );
          })}

          <li>
            <button
              type="button"
              className={styles.pageButton}
              disabled={disabled || currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              aria-label="Next page"
            >
              Next
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
