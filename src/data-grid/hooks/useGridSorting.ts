import { useCallback, useState } from 'react';
import type { SortingState, Updater } from '@tanstack/react-table';

export interface UseGridSortingOptions {
  sorting?: SortingState;
  defaultSorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  onAnnounce?: (message: string) => void;
}

export function useGridSorting({
  sorting: controlledSorting,
  defaultSorting = [],
  onSortingChange,
  onAnnounce,
}: UseGridSortingOptions) {
  const [uncontrolledSorting, setUncontrolledSorting] =
    useState<SortingState>(defaultSorting);

  const sorting = controlledSorting ?? uncontrolledSorting;

  const setSorting = useCallback(
    (updater: Updater<SortingState>) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      if (controlledSorting === undefined) {
        setUncontrolledSorting(next);
      }
      onSortingChange?.(next);
    },
    [controlledSorting, onSortingChange, sorting],
  );

  const cycleColumnSort = useCallback(
    (columnId: string, columnLabel: string) => {
      const current = sorting.find((s) => s.id === columnId);
      let next: SortingState;
      let announcement: string;

      if (!current) {
        next = [{ id: columnId, desc: false }];
        announcement = `Sorted by ${columnLabel}, ascending`;
      } else if (!current.desc) {
        next = [{ id: columnId, desc: true }];
        announcement = `Sorted by ${columnLabel}, descending`;
      } else {
        next = [];
        announcement = `Sorting cleared for ${columnLabel}`;
      }

      setSorting(next);
      onAnnounce?.(announcement);
    },
    [onAnnounce, setSorting, sorting],
  );

  return {
    sorting,
    setSorting,
    cycleColumnSort,
  };
}
