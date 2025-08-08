import { writeToString } from 'npm:@fast-csv/format'
import full from './sources/full.json' with { type: 'json' }
import { Cell, ElementalInfluences, MapCoords, Voronoi } from './index.d.ts'

type DataObj = Record<string, unknown>

if (import.meta.main) {
  const packCells = ((full as DataObj).pack as DataObj).cells as DataObj[]
  const gridCells = ((full as DataObj).grid as DataObj).cells as DataObj[]
  const biomes = (full as DataObj).biomesData as DataObj
  const rivers = ((full as DataObj).pack as DataObj).rivers as DataObj[]
  const biomeRecord: Record<number, string> = {}
  const surface: Record<number, Cell> = {}
  const baselineElements: ElementalInfluences = {
    aether: 0,
    air: 0,
    earth: 0,
    fire: 0,
    water: 0
  }

  const mapCoordsSrc = (full as DataObj).mapCoordinates as {  latT: number, latN: number, latS: number, lonT: number, lonE: number, lonW: number }
  const mapCoords: MapCoords = {
    latitude: {
      total: mapCoordsSrc.latT,
      north: mapCoordsSrc.latN,
      south: mapCoordsSrc.latS
    },
    longitude: {
      total: mapCoordsSrc.lonT,
      east: mapCoordsSrc.lonE,
      west: mapCoordsSrc.lonW
    }
  }

  const getBiome = (index: number): string => {
    const list = biomes.name as string[]
    const nameIndex = Math.max((biomes.i as number[]).indexOf(index), 0)
    return list[nameIndex]
  }

  const isCoastal = (neighbors: number[]): boolean => {
    return neighbors.some(id => biomeRecord[id] === 'Marine')
  }

  const siteToCoords = ([x, y]: [number, number]): {
    latitude: number,
    longitude: number
  } => {
    const { width, height } = (full as DataObj).info as DataObj
    const xf = x / (width as number)
    const yf = y / (height as number)
    return {
      latitude: mapCoords.latitude.north - (yf * mapCoords.latitude.total),
      longitude: mapCoords.longitude.west + (xf * mapCoords.longitude.total)
    }
  }

  for (const cell of packCells) {
    const id = cell.i as number
    biomeRecord[id] = getBiome(cell.biome as number)
  }

  const data = packCells.map((packCell: DataObj) => {
    const cell = packCell as DataObj
    const id = cell.i as number
    const gridCell = gridCells.find(gc => gc.i === cell.g as number)
    const neighbors = packCell.c as number[]
    const { latitude, longitude } = siteToCoords(cell.p as [number, number])
    const c = gridCell?.temp !== undefined
      ? gridCell.temp as number
      : undefined
    const f = c ? (c * 9) / 5 + 32 : undefined
    const temp = c ? { f: f as number, c: c as number } : undefined
    const precip = gridCell?.prec !== undefined
      ? (gridCell.prec as number) * 100
      : undefined

    const flow: number = rivers
      .filter(river => (river.cells as number[] ?? []).includes(id))
      .map(river => {
        const discharge = river.discharge as number
        const cells = river.cells as number[]
        const length = cells.length
        const accumulation = Math.min(cells.indexOf(id) + 2, length)
        return accumulation * (discharge / length)
      })
      .reduce((acc, curr) => acc + curr, 0)
    const reportedFlow = biomeRecord[id] === 'Marine' || flow < 1
      ? '—' : flow

    const [x, y] = cell.p as number[]
    const voronoi: Voronoi = {
      site: { x, y },
      v: cell.v as number[],
      border: packCell.b === 1
    }

    surface[id] = {
      id,
      coords: { latitude, longitude },
      voronoi,
      biome: biomeRecord[id],
      area: (cell.area as number ?? 0) * 400,
      temp,
      precip,
      elements: { ...baselineElements },
      neighbors
    }

    return [
      id,
      latitude,
      longitude,
      biomeRecord[id],
      isCoastal(neighbors) ? 'Coastal' : 'Landlocked',
      (packCell.area as number ?? 0) * 400,
      temp?.f ?? 'unknown',
      precip ?? 'unknown',
      reportedFlow,
      packCell.fl,
      neighbors.join(', ')
    ]
  })

  const rows = [
    ['ID', 'Latitude', 'Longitude', 'Biome', 'Littorality', 'Area', 'Temperature (C)', 'Precipitation', 'River Flow (m³/s)', 'Flux', 'Neighbors'],
    ...data
  ]

  const csv = await writeToString(rows)
  await Deno.mkdir('./extracted', { recursive: true })
  await Deno.writeTextFile('./extracted/cells.csv', csv)
  await Deno.writeTextFile('./extracted/surface.json', JSON.stringify(surface))
}
