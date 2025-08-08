import renderMap from './utils/visualize.ts'
import surface from './surface.json' with { type: 'json' }
import { Cell, CellFilter } from './index.d.ts'

if (import.meta.main) {
  const filterMarine: CellFilter = cell => cell.biome === 'Marine'
  const filterLand: CellFilter = cell => cell.biome !== 'Marine'
  await renderMap('coastline', Object.values(surface) as Cell[], [
    { filter: filterMarine, color: '#ffffff' },
    { filter: filterLand, color: '#aaaaaa' }
  ])
}
