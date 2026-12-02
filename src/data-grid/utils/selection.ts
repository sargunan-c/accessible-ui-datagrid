export function computeRangeSelection(
  orderedRowIds: readonly string[],
  anchorId: string | null,
  targetId: string,
  existingSelectedIds: ReadonlySet<string>,
  additive = true,
): string[] {
  if (!anchorId) {
    const next = new Set(additive ? existingSelectedIds : []);
    next.add(targetId);
    return Array.from(next);
  }

  const anchorIndex = orderedRowIds.indexOf(anchorId);
  const targetIndex = orderedRowIds.indexOf(targetId);

  if (anchorIndex === -1 || targetIndex === -1) {
    const next = new Set(additive ? existingSelectedIds : []);
    next.add(targetId);
    return Array.from(next);
  }

  const start = Math.min(anchorIndex, targetIndex);
  const end = Math.max(anchorIndex, targetIndex);

  const next = new Set(additive ? existingSelectedIds : []);
  for (let i = start; i <= end; i++) {
    const id = orderedRowIds[i];
    if (id !== undefined) {
      next.add(id);
    }
  }
  return Array.from(next);
}

export function toggleRowInSelection(
  existingSelectedIds: ReadonlySet<string>,
  rowId: string,
): string[] {
  const next = new Set(existingSelectedIds);
  if (next.has(rowId)) {
    next.delete(rowId);
  } else {
    next.add(rowId);
  }
  return Array.from(next);
}
