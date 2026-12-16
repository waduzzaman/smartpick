import { Graph } from '../algorithms/graph'
import type { StoreNode } from '../types'

/**
 * Fictional supermarket floor plan. 1 SVG unit = 5 cm (20 units = 1 m).
 * Aisles A–H are vertical walkways. Each has 5 vertices: 1 = back cross-aisle,
 * 2 = upper shelf bay, 3 = middle cross-aisle, 4 = lower shelf bay, 5 = front cross-aisle.
 */
export const AISLES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
export const AISLE_X = (i: number) => 120 + i * 100
export const ROW_Y = [80, 190, 300, 410, 520]
export const START = 'START'
export const STAGING = 'STAGING'
export const UNITS_PER_METRE = 20

export const SHELF_ROWS = [
  { y: 100, height: 180 },
  { y: 320, height: 180 },
]

export const storeNodes: StoreNode[] = [
  { id: START, x: 40, y: 560, kind: 'start' },
  { id: STAGING, x: 920, y: 560, kind: 'staging' },
  ...AISLES.flatMap((a, i) =>
    ROW_Y.map((y, r) => ({
      id: `${a}${r + 1}`,
      x: AISLE_X(i),
      y,
      kind: (r % 2 === 0 ? 'corridor' : 'aisle') as StoreNode['kind'],
    })),
  ),
]

export const nodeById = new Map(storeNodes.map((n) => [n.id, n]))

function metres(a: string, b: string): number {
  const p = nodeById.get(a)!
  const q = nodeById.get(b)!
  return Math.round((Math.hypot(p.x - q.x, p.y - q.y) / UNITS_PER_METRE) * 10) / 10
}

/** Builds the walking graph shared by Dijkstra, BFS and the SVG map. */
export function buildStoreGraph(): Graph {
  const g = new Graph()
  const link = (a: string, b: string) => g.addEdge(a, b, metres(a, b))
  AISLES.forEach((a, i) => {
    for (let r = 1; r < 5; r++) link(`${a}${r}`, `${a}${r + 1}`) // along the aisle
    if (i < AISLES.length - 1) {
      const next = AISLES[i + 1]
      for (const r of [1, 3, 5]) link(`${a}${r}`, `${next}${r}`) // back, middle, front cross-aisles
    }
  })
  link(START, 'A5')
  link(STAGING, 'H5')
  return g
}

export const storeGraph = buildStoreGraph()
