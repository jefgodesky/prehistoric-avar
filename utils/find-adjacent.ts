import { Cell } from '../index.d.ts'

const findAdjacent = (cells: Record<number, Cell>, set: number[]): number[] => {
  const raw = set.flatMap(index => cells[index].neighbors)
  const deduped = [...new Set(raw)]
  return deduped.filter(index => !set.includes(index))
}

export default findAdjacent
