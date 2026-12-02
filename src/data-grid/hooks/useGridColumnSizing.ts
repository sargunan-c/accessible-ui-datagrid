import { useCallback, useEffect, useRef, useState } from 'react';
import type { ColumnSizingState } from '@tanstack/react-table';

const DEFAULT_MIN_WIDTH = 80;
const DEFAULT_MAX_WIDTH = 640;

export function clampColumnWidth(
  width: number,
  minWidth = DEFAULT_MIN_WIDTH,
  maxWidth = DEFAULT_MAX_WIDTH,
): number {
  return Math.min(Math.max(Math.round(width), minWidth), maxWidth);
}

export function useGridColumnSizing(initialSizing: ColumnSizingState = {}) {
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(initialSizing);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const setColumnWidth = useCallback(
    (
      columnId: string,
      width: number,
      minWidth = DEFAULT_MIN_WIDTH,
      maxWidth = DEFAULT_MAX_WIDTH,
    ) => {
      const clamped = clampColumnWidth(width, minWidth, maxWidth);
      setColumnSizing((prev) => {
        if (prev[columnId] === clamped) return prev;
        return { ...prev, [columnId]: clamped };
      });
    },
    [],
  );

  const resizeByDelta = useCallback(
    (
      columnId: string,
      delta: number,
      currentWidth: number,
      minWidth = DEFAULT_MIN_WIDTH,
      maxWidth = DEFAULT_MAX_WIDTH,
    ) => {
      setColumnWidth(columnId, currentWidth + delta, minWidth, maxWidth);
    },
    [setColumnWidth],
  );

  const startResize = useCallback(
    (
      columnId: string,
      startX: number,
      startWidth: number,
      minWidth = DEFAULT_MIN_WIDTH,
      maxWidth = DEFAULT_MAX_WIDTH,
    ) => {
      cleanupRef.current?.();

      const previousUserSelect = document.body.style.userSelect;
      document.body.style.userSelect = 'none';

      const handleMove = (moveEvent: PointerEvent | MouseEvent) => {
        const delta = moveEvent.clientX - startX;
        setColumnWidth(columnId, startWidth + delta, minWidth, maxWidth);
      };

      const handleEnd = () => {
        document.body.style.userSelect = previousUserSelect;
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('pointerup', handleEnd);
        window.removeEventListener('mouseup', handleEnd);
        cleanupRef.current = null;
      };

      window.addEventListener('pointermove', handleMove);
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('pointerup', handleEnd);
      window.addEventListener('mouseup', handleEnd);
      cleanupRef.current = handleEnd;
    },
    [setColumnWidth],
  );

  return {
    columnSizing,
    setColumnSizing,
    setColumnWidth,
    resizeByDelta,
    startResize,
  };
}
