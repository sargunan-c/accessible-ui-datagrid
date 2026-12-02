import { memo } from 'react';
import styles from '../styles/DataGrid.module.css';

export interface GridFooterProps {
  totalRecords: number;
  filteredRecords: number;
  selectedCount: number;
  visibleStart: number;
  visibleEnd: number;
  mountedRowCount: number;
}

export const GridFooter = memo(function GridFooter({
  totalRecords,
  filteredRecords,
  selectedCount,
  visibleStart,
  visibleEnd,
  mountedRowCount,
}: GridFooterProps) {
  const rangeLabel =
    filteredRecords === 0 || visibleEnd < visibleStart
      ? '0'
      : `${(visibleStart + 1).toLocaleString('en-US')}–${(visibleEnd + 1).toLocaleString('en-US')}`;

  return (
    <div className={styles.footer} role="region" aria-label="Grid summary">
      <div className={styles.footerGroup}>
        <span className={styles.footerStat} data-testid="footer-total-records">
          Total records: <strong>{totalRecords.toLocaleString('en-US')}</strong>
        </span>
        <span className={styles.footerStat} data-testid="footer-filtered-records">
          Filtered: <strong>{filteredRecords.toLocaleString('en-US')}</strong>
        </span>
        <span className={styles.footerStat} data-testid="footer-selected-rows">
          Selected: <strong>{selectedCount.toLocaleString('en-US')}</strong>
        </span>
      </div>

      <div className={styles.footerGroup}>
        <span className={styles.footerStat} data-testid="footer-visible-range">
          Visible range: <strong>{rangeLabel}</strong>
        </span>
        <span className={styles.footerStat} data-testid="footer-mounted-dom">
          Mounted DOM rows: <strong>{mountedRowCount}</strong>
        </span>
      </div>
    </div>
  );
});
