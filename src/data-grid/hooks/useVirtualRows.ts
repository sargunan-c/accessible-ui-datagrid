import { useCallback, type RefObject } from 'react';
import {
  observeElementRect,
  useVirtualizer,
  type Rect,
  type Virtualizer,
} from '@tanstack/react-virtual';

export interface UseVirtualRowsOptions<T> {
  rows: readonly T[];
  getRowKey: (row: T, index: number) => string;
  scrollElementRef: RefObject<HTMLDivElement | null>;
  rowHeight: number;
  viewportHeight: number;
  overscan: number;
}

export function useVirtualRows<T>({
  rows,
  getRowKey,
  scrollElementRef,
  rowHeight,
  viewportHeight,
  overscan,
}: UseVirtualRowsOptions<T>) {
  const getScrollElement = useCallback(() => scrollElementRef.current, [scrollElementRef]);

  const getItemKey = useCallback(
    (index: number) => {
      const row = rows[index];
      return row ? getRowKey(row, index) : index;
    },
    [rows, getRowKey],
  );

  const estimateSize = useCallback(() => rowHeight, [rowHeight]);

  const observeRectWithFallback = useCallback(
    (
      instance: Virtualizer<HTMLDivElement, Element>,
      cb: (rect: Rect) => void,
    ) =>
      observeElementRect(instance, (rect) => {
        if (rect.height === 0 && viewportHeight > 0) {
          cb({
            width: rect.width || 1200,
            height: viewportHeight,
          });
        } else {
          cb(rect);
        }
      }),
    [viewportHeight],
  );

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement,
    estimateSize,
    overscan,
    getItemKey,
    useScrollendEvent: false,
    observeElementRect: observeRectWithFallback,
    initialRect: { width: 1200, height: viewportHeight },
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalHeight = virtualizer.getTotalSize();

  const startIndex = virtualItems.length > 0 ? virtualItems[0]!.index : 0;
  const endIndex =
    virtualItems.length > 0 ? virtualItems[virtualItems.length - 1]!.index : -1;

  const scrollToRowIndex = useCallback(
    (index: number) => {
      if (rows.length === 0) return;
      const clamped = Math.min(Math.max(0, index), rows.length - 1);
      virtualizer.scrollToIndex(clamped, { align: 'auto' });
    },
    [rows.length, virtualizer],
  );

  return {
    virtualItems,
    totalHeight,
    startIndex,
    endIndex,
    scrollToRowIndex,
  };
}
