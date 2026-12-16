import { Graph } from './graph'
import { MinHeap } from './minHeap'

/**
 * Dijkstra's single-source shortest paths using our binary MinHeap.
 * Works because all walking distances are non-negative.
 * Uses lazy deletion: instead of decrease-key, a vertex is re-inserted on every
 * improvement and stale entries are skipped, so the heap can hold up to O(E)
 * duplicate entries.
 * Time O((V + E) log V), worst-case auxiliary space O(V + E).
 */
export interface DijkstraResult {
  dist: Map<string, number>
  prev: Map<string, string | null>
}

export function dijkstra(graph: Graph, source: string): DijkstraResult {
  const dist = new Map<string, number>()
  const prev = new Map<string, string | null>()
  for (const v of graph.vertices()) {
    dist.set(v, Infinity)
    prev.set(v, null)
  }
  if (!graph.hasVertex(source)) return { dist, prev }

  dist.set(source, 0)
  const heap = new MinHeap<{ node: string; d: number }>((a, b) => a.d - b.d)
  heap.insert({ node: source, d: 0 })

  while (!heap.isEmpty()) {
    const { node, d } = heap.extractMin()!
    if (d > dist.get(node)!) continue // stale heap entry (lazy deletion)
    for (const { to, weight } of graph.neighbors(node)) {
      const candidate = d + weight
      if (candidate < dist.get(to)!) {
        dist.set(to, candidate)
        prev.set(to, node)
        heap.insert({ node: to, d: candidate })
      }
    }
  }
  return { dist, prev }
}

/** Follow prev pointers back from target. O(V) */
export function reconstructPath(prev: Map<string, string | null>, source: string, target: string): string[] {
  const path: string[] = []
  let current: string | null | undefined = target
  while (current) {
    path.push(current)
    if (current === source) break
    current = prev.get(current)
  }
  path.reverse()
  return path[0] === source ? path : []
}

/** Distance is Infinity and path is [] when target is unreachable. */
export function shortestPath(graph: Graph, source: string, target: string): { distance: number; path: string[] } {
  if (!graph.hasVertex(source) || !graph.hasVertex(target)) return { distance: Infinity, path: [] }
  const { dist, prev } = dijkstra(graph, source)
  const distance = dist.get(target)!
  if (distance === Infinity) return { distance, path: [] }
  return { distance, path: reconstructPath(prev, source, target) }
}
