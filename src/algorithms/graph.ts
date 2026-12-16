/**
 * Undirected weighted graph using an adjacency list (Map of edge arrays).
 * Space: O(V + E).
 */
export interface Edge {
  to: string
  weight: number
}

export class Graph {
  private adj = new Map<string, Edge[]>()

  /** O(1) */
  addVertex(id: string): void {
    if (!this.adj.has(id)) this.adj.set(id, [])
  }

  /** O(1) – adds the edge in both directions (undirected walking path). */
  addEdge(a: string, b: string, weight: number): void {
    if (weight < 0) throw new Error('Walking distances must be non-negative')
    this.addVertex(a)
    this.addVertex(b)
    this.adj.get(a)!.push({ to: b, weight })
    this.adj.get(b)!.push({ to: a, weight })
  }

  hasVertex(id: string): boolean {
    return this.adj.has(id)
  }

  neighbors(id: string): Edge[] {
    return this.adj.get(id) ?? []
  }

  vertices(): string[] {
    return [...this.adj.keys()]
  }

  /** Each undirected edge returned once. O(V + E) */
  edges(): { from: string; to: string; weight: number }[] {
    const result: { from: string; to: string; weight: number }[] = []
    for (const [from, list] of this.adj) {
      for (const e of list) if (from < e.to) result.push({ from, to: e.to, weight: e.weight })
    }
    return result
  }

  get vertexCount(): number {
    return this.adj.size
  }

  get edgeCount(): number {
    let total = 0
    for (const list of this.adj.values()) total += list.length
    return total / 2
  }
}

/**
 * Breadth-first search from start; returns vertices in visit order.
 * Uses an array queue with a head index. Time O(V + E), space O(V).
 */
export function bfs(graph: Graph, start: string): string[] {
  if (!graph.hasVertex(start)) return []
  const visited = new Set<string>([start])
  const queue: string[] = [start]
  let head = 0
  while (head < queue.length) {
    const current = queue[head++]
    for (const { to } of graph.neighbors(current)) {
      if (!visited.has(to)) {
        visited.add(to)
        queue.push(to)
      }
    }
  }
  return queue
}

/** The store is connected if BFS from any vertex reaches every vertex. O(V + E) */
export function isConnected(graph: Graph): boolean {
  const all = graph.vertices()
  if (all.length === 0) return true
  return bfs(graph, all[0]).length === all.length
}
