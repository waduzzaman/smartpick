import { describe, expect, it } from 'vitest'
import { MinHeap } from './minHeap'
import { Graph, bfs, isConnected } from './graph'
import { shortestPath } from './dijkstra'
import { planBaselineRoute, planOptimizedRoute } from './routePlanner'
import { RecoveryQueue } from './recoveryQueue'
import { insertionSort, mergeSort } from './sorting'
import { createProductIndex, rankSubstitutes } from './productLookup'
import { storeGraph, START, STAGING } from '../data/store'
import { products } from '../data/products'
import { orders } from '../data/orders'
import { orderPriority } from '../state/simulation'

describe('MinHeap', () => {
  it('extracts numbers in ascending order', () => {
    const h = new MinHeap<number>((a, b) => a - b)
    ;[5, 3, 8, 1, 9, 2].forEach((n) => h.insert(n))
    expect(h.peek()).toBe(1)
    const out: number[] = []
    while (!h.isEmpty()) out.push(h.extractMin()!)
    expect(out).toEqual([1, 2, 3, 5, 8, 9])
    expect(h.extractMin()).toBeUndefined()
  })

  it('prioritizes orders by deadline with stable arrival tie-breaking', () => {
    const h = new MinHeap(orderPriority)
    orders.forEach((o) => h.insert(o))
    const ids: string[] = []
    while (!h.isEmpty()) ids.push(h.extractMin()!.id)
    expect(ids).toEqual(['O-1002', 'O-1004', 'O-1003', 'O-1006', 'O-1001', 'O-1005'])
  })
})

function smallGraph(): Graph {
  const g = new Graph()
  g.addEdge('A', 'B', 4)
  g.addEdge('A', 'C', 1)
  g.addEdge('C', 'B', 2)
  g.addEdge('B', 'D', 5)
  g.addVertex('Z') // isolated
  return g
}

describe('Dijkstra', () => {
  it('finds the known shortest path', () => {
    expect(shortestPath(smallGraph(), 'A', 'D')).toEqual({ distance: 8, path: ['A', 'C', 'B', 'D'] })
  })

  it('handles unreachable and unknown vertices', () => {
    expect(shortestPath(smallGraph(), 'A', 'Z')).toEqual({ distance: Infinity, path: [] })
    expect(shortestPath(smallGraph(), 'A', 'missing')).toEqual({ distance: Infinity, path: [] })
  })
})

describe('BFS connectivity', () => {
  it('detects disconnected graph', () => {
    expect(isConnected(smallGraph())).toBe(false)
    expect(bfs(smallGraph(), 'A')).toHaveLength(4)
  })

  it('store graph is connected with at least 18 vertices', () => {
    expect(storeGraph.vertexCount).toBeGreaterThanOrEqual(18)
    expect(isConnected(storeGraph)).toBe(true)
  })
})

describe('Route planners', () => {
  const index = createProductIndex(products)
  for (const order of orders) {
    const items = order.items.map((id) => ({ productId: id, node: index.get(id)!.node }))
    const required = new Set(items.map((i) => i.node))
    for (const [name, plan] of [
      ['baseline', planBaselineRoute(storeGraph, items, START, STAGING)],
      ['optimized', planOptimizedRoute(storeGraph, items, START, STAGING)],
    ] as const) {
      it(`${name} route for ${order.id} visits all locations and correct endpoints`, () => {
        expect(plan.path[0]).toBe(START)
        expect(plan.path[plan.path.length - 1]).toBe(STAGING)
        for (const node of required) expect(plan.path).toContain(node)
        expect(new Set(plan.stops)).toEqual(required)
        expect([...plan.productOrder].sort()).toEqual([...order.items].sort())
        // every consecutive pair must be a real graph edge
        for (let i = 0; i < plan.path.length - 1; i++) {
          expect(storeGraph.neighbors(plan.path[i]).some((e) => e.to === plan.path[i + 1])).toBe(true)
        }
      })
    }
  }

  it('groups multiple products at the same location', () => {
    const g = new Graph()
    g.addEdge('S', 'X', 1)
    g.addEdge('X', 'E', 1)
    const plan = planOptimizedRoute(g, [{ productId: 'a', node: 'X' }, { productId: 'b', node: 'X' }], 'S', 'E')
    expect(plan.stops).toEqual(['X'])
    expect(plan.productOrder).toEqual(['a', 'b'])
    expect(plan.distance).toBe(2)
  })
})

describe('RecoveryQueue', () => {
  it('is FIFO and rejects duplicates and second retries', () => {
    const q = new RecoveryQueue<string>()
    expect(q.enqueue('a')).toBe(true)
    expect(q.enqueue('b')).toBe(true)
    expect(q.enqueue('a')).toBe(false)
    expect(q.size).toBe(2)
    expect(q.dequeue()).toBe('a')
    expect(q.enqueue('a')).toBe(false) // only one retry
    expect(q.dequeue()).toBe('b')
    expect(q.isEmpty()).toBe(true)
    expect(q.dequeue()).toBeUndefined()
  })
})

describe('Sorting', () => {
  const nums = [9, 4, 7, 1, 1, 8, 0, 3]
  const expected = [0, 1, 1, 3, 4, 7, 8, 9]
  it('insertion sort and merge sort produce sorted output', () => {
    expect(insertionSort(nums, (a, b) => a - b)).toEqual(expected)
    expect(mergeSort(nums, (a, b) => a - b)).toEqual(expected)
    expect(mergeSort([], (a: number, b: number) => a - b)).toEqual([])
    expect(nums[0]).toBe(9) // input not mutated
  })

  it('merge sort is stable', () => {
    const data = [{ k: 2, id: 'a' }, { k: 1, id: 'b' }, { k: 2, id: 'c' }, { k: 1, id: 'd' }]
    expect(mergeSort(data, (a, b) => a.k - b.k).map((d) => d.id)).toEqual(['b', 'd', 'a', 'c'])
  })

  it('ranks substitutes by similarity, same category, available, max 3', () => {
    const milk = products.find((p) => p.id === 'P05')!
    const ranked = rankSubstitutes(milk, products)
    expect(ranked.length).toBeLessThanOrEqual(3)
    expect(ranked[0].product.id).toBe('P06')
    ranked.forEach((c) => {
      expect(c.product.category).toBe('Dairy')
      expect(c.product.available).toBe(true)
    })
    for (let i = 1; i < ranked.length; i++) expect(ranked[i].score).toBeGreaterThanOrEqual(ranked[i - 1].score)
  })
})
