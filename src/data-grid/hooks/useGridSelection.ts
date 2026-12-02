import { useCallback, useMemo, useRef, useState } from 'react';
import type { GridSelectionMode } from '../types/grid.types';
import { computeRangeSelection, toggleRowInSelection } from '../utils/selection';

export interface UseGridSelectionOptions {
  selectionMode: GridSelectionMode;
  selectedRowIds?: readonly string[];
  defaultSelectedRowIds?: readonly string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  orderedRowIds: readonly string[];
  onAnnounce?: (message: string) => void;
}

export function useGridSelection({
  selectionMode,
  selectedRowIds: controlledIds,
  defaultSelectedRowIds = [],
  onSelectionChange,
  orderedRowIds,
  onAnnounce,
}: UseGridSelectionOptions) {
  const [uncontrolledIds, setUncontrolledIds] = useState<string[]>(() => [
    ...defaultSelectedRowIds,
  ]);
  const activeIds = controlledIds ?? uncontrolledIds;
  const selectedSet = useMemo(() => new Set(activeIds), [activeIds]);
  const anchorIdRef = useRef<string | null>(null);

  const commitSelection = useCallback(
    (nextIds: string[], announcement?: string) => {
      if (controlledIds === undefined) {
        setUncontrolledIds(nextIds);
      }
      onSelectionChange?.(nextIds);
      if (announcement) {
        onAnnounce?.(announcement);
      }
    },
    [controlledIds, onAnnounce, onSelectionChange],
  );

  const selectRow = useCallback(
    (rowId: string, options?: { shiftKey?: boolean; toggleOnly?: boolean }) => {
      if (selectionMode === 'single') {
        const alreadySelected = selectedSet.has(rowId) && activeIds.length === 1;
        const next = alreadySelected && options?.toggleOnly ? [] : [rowId];
        anchorIdRef.current = rowId;
        commitSelection(
          next,
          next.length === 0 ? 'Selection cleared' : `Selected row ${rowId}`,
        );
        return;
      }

      if (options?.shiftKey && anchorIdRef.current) {
        const next = computeRangeSelection(
          orderedRowIds,
          anchorIdRef.current,
          rowId,
          selectedSet,
          true,
        );
        commitSelection(next, `${next.length} rows selected`);
        return;
      }

      const next = toggleRowInSelection(selectedSet, rowId);
      anchorIdRef.current = rowId;
      commitSelection(next, `${next.length} rows selected`);
    },
    [activeIds.length, commitSelection, orderedRowIds, selectedSet, selectionMode],
  );

  const selectRangeFromAnchor = useCallback(
    (targetRowId: string) => {
      if (selectionMode !== 'multiple') {
        selectRow(targetRowId);
        return;
      }
      if (!anchorIdRef.current) {
        anchorIdRef.current = targetRowId;
      }
      const next = computeRangeSelection(
        orderedRowIds,
        anchorIdRef.current,
        targetRowId,
        selectedSet,
        true,
      );
      commitSelection(next, `${next.length} rows selected`);
    },
    [commitSelection, orderedRowIds, selectRow, selectedSet, selectionMode],
  );

  const toggleAllVisible = useCallback(
    (visibleIds: readonly string[]) => {
      if (selectionMode !== 'multiple') return;
      const allVisibleSelected =
        visibleIds.length > 0 && visibleIds.every((id) => selectedSet.has(id));

      if (allVisibleSelected) {
        const visibleSet = new Set(visibleIds);
        const next = activeIds.filter((id) => !visibleSet.has(id));
        commitSelection(next, 'Visible rows deselected');
      } else {
        const merged = new Set(activeIds);
        for (const id of visibleIds) merged.add(id);
        const next = Array.from(merged);
        commitSelection(next, `Selected all ${visibleIds.length} visible rows`);
      }
    },
    [activeIds, commitSelection, selectedSet, selectionMode],
  );

  const selectAllDataset = useCallback(
    (allIds: readonly string[]) => {
      if (selectionMode !== 'multiple') return;
      commitSelection([...allIds], `Selected all ${allIds.length} records`);
    },
    [commitSelection, selectionMode],
  );

  const clearSelection = useCallback(() => {
    anchorIdRef.current = null;
    commitSelection([], 'Selection cleared');
  }, [commitSelection]);

  return {
    selectedIds: activeIds,
    selectedSet,
    selectedCount: activeIds.length,
    selectRow,
    selectRangeFromAnchor,
    toggleAllVisible,
    selectAllDataset,
    clearSelection,
  };
}
