export interface Coords {
  latitude: number
  longitude: number
}

export interface Voronoi {
  site: {
    x: number
    y: number
  }
  v: number[]
  border: boolean
}

export interface Cell {
  id: number
  coords: Coords
  voronoi: Voronoi
  biome: string
  area: number
  temp?: {
    f: number
    c: number
  }
  precip?: number
  elements: ElementalInfluences
  neighbors: number[]
}

export type CellFilter = (cell: Cell) => boolean

export interface MapCoords {
  latitude: {
    total: number
    north: number
    south: number
  }
  longitude: {
    total: number
    east: number
    west: number
  }
}

export interface ElementalInfluences {
  aether: number
  air: number
  earth: number
  fire: number
  water: number
}
