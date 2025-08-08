import { Delaunay } from 'd3-delaunay'
import { Cell, CellFilter } from '../index.d.ts'

const getDimensionalBounds = (points: [number, number][], index: 0 | 1): {
  min: number,
  max: number
} => {
  const values = points.map(point => point[index])
  return {
    min: Math.min(...values),
    max: Math.max(...values)
  }
}

const getBounds = (points: [number, number][]): {
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
} => {
  const { min: minX, max: maxX } = getDimensionalBounds(points, 0)
  const { min: minY, max: maxY } = getDimensionalBounds(points, 1)
  return { minX, minY, maxX, maxY }
}

const colorPolygon = (
  cell: Cell,
  points: string,
  colors: Array<{ filter: CellFilter, color: string }>
): string => {
  for (const { filter, color } of colors) {
    if (filter(cell)) {
      return `<polygon points="${points}" fill="${color}" />`
    }
  }

  return `<polygon points="${points}" />`
}

const renderMap = async (
  name: string,
  cells: Cell[],
  colors: Array<{ filter: CellFilter, color: string }>
): Promise<void> => {
  const points = cells.map(cell => [cell.voronoi.site.x, cell.voronoi.site.y]) as [number, number][]
  const { minX, minY, maxX, maxY } = getBounds(points)
  const delaunay = Delaunay.from(points)
  const voronoi = delaunay.voronoi([minX, minY, maxX, maxY])

  const polygons: string[] = cells.map((cell, index) => {
    const points: [number, number][] | null = voronoi.cellPolygon(index)
    if (points === null) return null
    const pointsStr = points.map((coords: [number, number]) => coords.join(',')).join(' ')
    return colorPolygon(cell, pointsStr, colors)
  }).filter(polygon => polygon !== null)

  await Deno.writeTextFile(`./maps/${name}.svg`, `<svg
xmlns="http://www.w3.org/2000/svg"
viewBox="${minX} ${minY} ${maxX} ${maxY}"
preserveAspectRatio="xMidYMid meet">
${polygons.join('\n')}
</svg>`)
}

export default renderMap
