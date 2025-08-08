import { Cell, CellFilter } from '../index.d.ts'
import findAdjacent from './find-adjacent.ts'

const findRegion = (
  cells: Record<number, Cell>,
  start: Cell | number,
  filter: CellFilter
): number[] => {
  let indices = [typeof start === 'number' ? start : start.id]
  let previousSize

  do {
    previousSize = indices.length
    const adjacent = findAdjacent(cells, indices)
      .filter(index => filter(cells[index]))
    indices = [...new Set([...indices, ...adjacent])]
  } while (indices.length > previousSize)

  return indices
}

export default findRegion
