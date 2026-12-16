import { Graph } from './graph'
import { dijkstra, reconstructPath } from './dijkstra'

/**
 * Route planning for one order.
 * Baseline: products sharing a node are grouped into one stop, and stops are
 * visited in the order each location FIRST appears in the original product list
 * (later products at an already-listed node are picked at that earlier stop).
 * Optimized: nearest-neighbour HEURISTIC – from the current position always
 * walk to the closest unvisited location (by Dijkstra distance).
 * It is usually shorter than the baseline but NOT guaranteed to be optimal
 * or even shorter.
 *
 * Complexity (n products, k distinct locations, k ≤ V):
 * - Grouping: O(n).
 * - Stop selection: k Dijkstra runs O(k (V + E) log V) plus scanning the
 *   remaining locations each step, O(k²) in total.
 * - Path building: k + 1 more Dijkstra runs and path reconstructions,
 *   O(k (V + E) log V).
 * - Total time O(k (V + E) log V + k²) = O(k (V + E) log V) since k ≤ V.
 * - Space: O(V + E) per Dijkstra run (reused) plus the stored full path,
 *   up to O(kV) vertices, and O(n) for stops / product order.
 *   Total O(V + E + kV + n).
 * Baseline is the same minus stop selection: O(k (V + E) log V) time.
 */
export interface RouteItem {
  productId: string
  node: string
}

export interface RoutePlan {
  stops: string[] // distinct product locations in visit order
  productOrder: string[] // product IDs in visit order
  path: string[] // full vertex path Start → … → Staging
  distance: number // metres
}

/** Group products by location, keeping first-appearance order. O(n) for n products */
function groupByNode(items: RouteItem[]): Map<string, string[]> {
  const groups = new Map<string, string[]>()
  for (const item of items) {
    if (!groups.has(item.node)) groups.set(item.node, [])
    groups.get(item.node)!.push(item.productId)
  }
  return groups
}

/** Joins shortest paths between consecutive stops into one full route. */
function buildPlan(graph: Graph, stops: string[], groups: Map<string, string[]>, start: string, end: string): RoutePlan {
  const waypoints = [start, ...stops, end]
  const path: string[] = [start]
  let distance = 0
  for (let i = 0; i < waypoints.length - 1; i++) {
    const { dist, prev } = dijkstra(graph, waypoints[i])
    const d = dist.get(waypoints[i + 1]) ?? Infinity
    if (d === Infinity) throw new Error(`No walking path from ${waypoints[i]} to ${waypoints[i + 1]}`)
    distance += d
    path.push(...reconstructPath(prev, waypoints[i], waypoints[i + 1]).slice(1))
  }
  const productOrder = stops.flatMap((s) => groups.get(s) ?? [])
  return { stops, productOrder, path, distance: round(distance) }
}

export function planBaselineRoute(graph: Graph, items: RouteItem[], start: string, end: string): RoutePlan {
  const groups = groupByNode(items)
  return buildPlan(graph, [...groups.keys()], groups, start, end)
}

export function planOptimizedRoute(graph: Graph, items: RouteItem[], start: string, end: string): RoutePlan {
  const groups = groupByNode(items)
  const remaining = new Set(groups.keys())
  const stops: string[] = []
  let current = start
  while (remaining.size > 0) {
    const { dist } = dijkstra(graph, current)
    let best: string | null = null
    for (const node of remaining) {
      // Tie-break on node ID so the result is deterministic.
      if (best === null || dist.get(node)! < dist.get(best)! || (dist.get(node) === dist.get(best) && node < best)) best = node
    }
    stops.push(best!)
    remaining.delete(best!)
    current = best!
  }
  return buildPlan(graph, stops, groups, start, end)
}

/** Positive = optimized is shorter; negative = heuristic produced a longer route. */
export function percentSaved(baseline: number, optimized: number): number {
  if (baseline === 0) return 0
  return round(((baseline - optimized) / baseline) * 100)
}

export function round(n: number): number {
  return Math.round(n * 10) / 10
}
