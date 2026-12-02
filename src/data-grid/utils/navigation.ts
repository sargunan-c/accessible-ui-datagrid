import type { GridCellCoordinate } from '../types/grid.types';

export interface NavigationOptions {
  current: GridCellCoordinate;
  key: string;
  ctrlKey: boolean;
  rowCount: number;
  colCount: number;
  pageSize?: number;
}

export function getNextCellCoord({
  current,
  key,
  ctrlKey,
  rowCount,
  colCount,
  pageSize = 10,
}: NavigationOptions): GridCellCoordinate | null {
  if (rowCount <= 0 || colCount <= 0) return null;

  const maxRow = rowCount - 1;
  const maxCol = colCount - 1;

  switch (key) {
    case 'ArrowUp':
      return {
        rowIndex: Math.max(0, current.rowIndex - 1),
        colIndex: current.colIndex,
      };
    case 'ArrowDown':
      return {
        rowIndex: Math.min(maxRow, current.rowIndex + 1),
        colIndex: current.colIndex,
      };
    case 'ArrowLeft':
      return {
        rowIndex: current.rowIndex,
        colIndex: Math.max(0, current.colIndex - 1),
      };
    case 'ArrowRight':
      return {
        rowIndex: current.rowIndex,
        colIndex: Math.min(maxCol, current.colIndex + 1),
      };
    case 'Home':
      return {
        rowIndex: ctrlKey ? 0 : current.rowIndex,
        colIndex: 0,
      };
    case 'End':
      return {
        rowIndex: ctrlKey ? maxRow : current.rowIndex,
        colIndex: maxCol,
      };
    case 'PageUp':
      return {
        rowIndex: Math.max(0, current.rowIndex - pageSize),
        colIndex: current.colIndex,
      };
    case 'PageDown':
      return {
        rowIndex: Math.min(maxRow, current.rowIndex + pageSize),
        colIndex: current.colIndex,
      };
    default:
      return null;
  }
}

export function clampCellCoord(
  coord: GridCellCoordinate,
  rowCount: number,
  colCount: number,
): GridCellCoordinate {
  return {
    rowIndex: Math.min(Math.max(0, coord.rowIndex), Math.max(0, rowCount - 1)),
    colIndex: Math.min(Math.max(0, coord.colIndex), Math.max(0, colCount - 1)),
  };
}
