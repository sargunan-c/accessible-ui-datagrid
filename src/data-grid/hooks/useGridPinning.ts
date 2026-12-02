import { useCallback, useMemo, useState } from 'react';
import type { Column, ColumnPinningState } from '@tanstack/react-table';
import type { GridPinSide } from '../types/grid.types';

export interface UseGridPinningOptions {
  columnPinning?: ColumnPinningState;
  defaultColumnPinning?: ColumnPinningState;
  onColumnPinningChange?: (pinning: ColumnPinningState) => void;
  onAnnounce?: (message: string) => void;
}

export function useGridPinning({
  columnPinning: controlledPinning,
  defaultColumnPinning = { left: [], right: [] },
  onColumnPinningChange,
  onAnnounce,
}: UseGridPinningOptions) {
  const [uncontrolledPinning, setUncontrolledPinning] =
    useState<ColumnPinningState>(defaultColumnPinning);

  const columnPinning = controlledPinning ?? uncontrolledPinning;

  const updatePinning = useCallback(
    (next: ColumnPinningState) => {
      if (controlledPinning === undefined) {
        setUncontrolledPinning(next);
      }
      onColumnPinningChange?.(next);
    },
    [controlledPinning, onColumnPinningChange],
  );

  const pinColumn = useCallback(
    (columnId: string, side: GridPinSide, columnLabel?: string) => {
      const currentLeft = (columnPinning.left ?? []).filter((id) => id !== columnId);
      const currentRight = (columnPinning.right ?? []).filter((id) => id !== columnId);

      const next: ColumnPinningState = {
        left: side === 'left' ? [...currentLeft, columnId] : currentLeft,
        right: side === 'right' ? [columnId, ...currentRight] : currentRight,
      };

      updatePinning(next);

      if (onAnnounce && columnLabel) {
        if (side === 'left') {
          onAnnounce(`Pinned ${columnLabel} column to left`);
        } else if (side === 'right') {
          onAnnounce(`Pinned ${columnLabel} column to right`);
        } else {
          onAnnounce(`Unpinned ${columnLabel} column`);
        }
      }
    },
    [columnPinning, onAnnounce, updatePinning],
  );

  const getColumnPinSide = useCallback(
    (columnId: string): GridPinSide => {
      if (columnPinning.left?.includes(columnId)) return 'left';
      if (columnPinning.right?.includes(columnId)) return 'right';
      return false;
    },
    [columnPinning],
  );

  return {
    columnPinning,
    setColumnPinning: updatePinning,
    pinColumn,
    getColumnPinSide,
  };
}

export interface StickyOffsets {
  leftOffsets: Record<string, number>;
  rightOffsets: Record<string, number>;
  lastLeftPinnedId: string | null;
  firstRightPinnedId: string | null;
}

export function computeStickyOffsets<TData extends object>(
  orderedColumns: readonly Column<TData, unknown>[],
  getColumnPinSide: (columnId: string) => GridPinSide,
  columnSizing?: Record<string, number>,
): StickyOffsets {
  const leftOffsets: Record<string, number> = {};
  const rightOffsets: Record<string, number> = {};

  const getWidth = (col: Column<TData, unknown>) =>
    columnSizing?.[col.id] ?? col.getSize();

  let leftAcc = 0;
  let lastLeftPinnedId: string | null = null;
  for (const col of orderedColumns) {
    if (getColumnPinSide(col.id) === 'left') {
      leftOffsets[col.id] = leftAcc;
      leftAcc += getWidth(col);
      lastLeftPinnedId = col.id;
    }
  }

  let rightAcc = 0;
  let firstRightPinnedId: string | null = null;
  for (let i = orderedColumns.length - 1; i >= 0; i--) {
    const col = orderedColumns[i]!;
    if (getColumnPinSide(col.id) === 'right') {
      rightOffsets[col.id] = rightAcc;
      rightAcc += getWidth(col);
      firstRightPinnedId = col.id;
    }
  }

  return { leftOffsets, rightOffsets, lastLeftPinnedId, firstRightPinnedId };
}

export function useOrderedColumnsWithPinning<TData extends object>(
  visibleColumns: readonly Column<TData, unknown>[],
  getColumnPinSide: (columnId: string) => GridPinSide,
): Column<TData, unknown>[] {
  return useMemo(() => {
    const left: Column<TData, unknown>[] = [];
    const center: Column<TData, unknown>[] = [];
    const right: Column<TData, unknown>[] = [];

    for (const col of visibleColumns) {
      const side = getColumnPinSide(col.id);
      if (side === 'left') left.push(col);
      else if (side === 'right') right.push(col);
      else center.push(col);
    }

    return [...left, ...center, ...right];
  }, [visibleColumns, getColumnPinSide]);
}
