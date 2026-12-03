import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { GridCellCoordinate } from '../types/grid.types';
import { clampCellCoord, getNextCellCoord } from '../utils/navigation';

export interface UseGridKeyboardOptions {
  enabled: boolean;
  rowCount: number;
  colCount: number;
  pageSize?: number;
  gridRef: RefObject<HTMLDivElement | null>;
  scrollToRowIndex: (index: number) => void;
  onToggleRowSelection?: (rowIndex: number, shiftKey: boolean) => void;
  onRangeSelectRow?: (rowIndex: number) => void;
}

function isNativeInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    const type = target.getAttribute('type');
    return type !== 'checkbox';
  }
  return target.isContentEditable;
}

export function useGridKeyboard({
  enabled,
  rowCount,
  colCount,
  pageSize = 10,
  gridRef,
  scrollToRowIndex,
  onToggleRowSelection,
  onRangeSelectRow,
}: UseGridKeyboardOptions) {
  const [activeCell, setActiveCell] = useState<GridCellCoordinate>({
    rowIndex: 0,
    colIndex: 0,
  });
  const pendingFocusCoordRef = useRef<GridCellCoordinate | null>(null);
  const moveRafRef = useRef<number | null>(null);

  const clampedActive = clampCellCoord(activeCell, rowCount, colCount);

  useEffect(() => {
    return () => {
      if (moveRafRef.current !== null) {
        cancelAnimationFrame(moveRafRef.current);
      }
    };
  }, []);

  const focusCellElement = useCallback(
    (coord: GridCellCoordinate) => {
      const root = gridRef.current;
      if (!root) return false;
      const selector = `[data-row-index="${coord.rowIndex}"][data-col-index="${coord.colIndex}"]`;
      const cellEl = root.querySelector<HTMLElement>(selector);
      if (cellEl) {
        cellEl.focus();
        return true;
      }
      return false;
    },
    [gridRef],
  );

  useEffect(() => {
    const pending = pendingFocusCoordRef.current;
    if (!pending) return;

    let timerId: ReturnType<typeof setTimeout> | null = null;
    const rafId = requestAnimationFrame(() => {
      if (focusCellElement(pending)) {
        pendingFocusCoordRef.current = null;
      } else {
        timerId = setTimeout(() => {
          focusCellElement(pending);
          pendingFocusCoordRef.current = null;
        }, 16);
      }
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [activeCell, focusCellElement]);

  const moveFocusTo = useCallback(
    (coord: GridCellCoordinate) => {
      const clamped = clampCellCoord(coord, rowCount, colCount);
      setActiveCell(clamped);
      pendingFocusCoordRef.current = clamped;
      scrollToRowIndex(clamped.rowIndex);
      if (moveRafRef.current !== null) {
        cancelAnimationFrame(moveRafRef.current);
      }
      moveRafRef.current = requestAnimationFrame(() => {
        moveRafRef.current = null;
        if (focusCellElement(clamped)) {
          pendingFocusCoordRef.current = null;
        }
      });
    },
    [colCount, focusCellElement, rowCount, scrollToRowIndex],
  );

  const handleCellFocus = useCallback((rowIndex: number, colIndex: number) => {
    setActiveCell((prev) =>
      prev.rowIndex === rowIndex && prev.colIndex === colIndex
        ? prev
        : { rowIndex, colIndex },
    );
  }, []);

  const handleGridKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (!enabled || rowCount === 0 || colCount === 0) return;
      if (isNativeInteractiveTarget(event.target)) return;

      const targetEl = event.target as HTMLElement | null;
      const cellEl = targetEl?.closest<HTMLElement>('[data-row-index][data-col-index]');
      if (!cellEl) return;

      const current: GridCellCoordinate = {
        rowIndex: Number(cellEl.dataset.rowIndex ?? clampedActive.rowIndex),
        colIndex: Number(cellEl.dataset.colIndex ?? clampedActive.colIndex),
      };

      if (event.key === ' ' || event.key === 'Enter') {
        if (targetEl?.tagName === 'INPUT' && targetEl.getAttribute('type') === 'checkbox') {
          return;
        }
        if (targetEl?.tagName === 'BUTTON') {
          return;
        }
        if (onToggleRowSelection) {
          event.preventDefault();
          onToggleRowSelection(current.rowIndex, event.shiftKey);
        }
        return;
      }

      const next = getNextCellCoord({
        current,
        key: event.key,
        ctrlKey: event.ctrlKey || event.metaKey,
        rowCount,
        colCount,
        pageSize,
      });

      if (!next) return;

      event.preventDefault();
      moveFocusTo(next);

      if (event.shiftKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        onRangeSelectRow?.(next.rowIndex);
      }
    },
    [
      clampedActive.colIndex,
      clampedActive.rowIndex,
      colCount,
      enabled,
      moveFocusTo,
      onRangeSelectRow,
      onToggleRowSelection,
      pageSize,
      rowCount,
    ],
  );

  return {
    activeCell: clampedActive,
    handleCellFocus,
    handleGridKeyDown,
    moveFocusTo,
  };
}
