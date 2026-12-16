import { planBaselineRoute, planOptimizedRoute, percentSaved, round, type RoutePlan } from '../algorithms/routePlanner'
import { createProductIndex } from '../algorithms/productLookup'
import { dijkstra } from '../algorithms/dijkstra'
import { products } from '../data/products'
import { orders } from '../data/orders'
import { storeGraph, START, STAGING } from '../data/store'
import type { Order } from '../types'

export const productIndex = createProductIndex(products)
export const orderIndex = new Map(orders.map((o) => [o.id, o]))

export interface OrderPlans {
  baseline: RoutePlan
  optimized: RoutePlan
  saved: number // metres (may be negative)
  savedPercent: number
}

export function planOrder(order: Order): OrderPlans {
  const items = order.items.map((id) => ({ productId: id, node: productIndex.get(id)!.node }))
  const baseline = planBaselineRoute(storeGraph, items, START, STAGING)
  const optimized = planOptimizedRoute(storeGraph, items, START, STAGING)
  return {
    baseline,
    optimized,
    saved: round(baseline.distance - optimized.distance),
    savedPercent: percentSaved(baseline.distance, optimized.distance),
  }
}

export const orderPlans = new Map(orders.map((o) => [o.id, planOrder(o)]))

/** Cached single-source Dijkstra results, used for the picker's actual walking. */
const distCache = new Map<string, Map<string, number>>()
export function walkingDistance(from: string, to: string): number {
  if (!distCache.has(from)) distCache.set(from, dijkstra(storeGraph, from).dist)
  return distCache.get(from)!.get(to) ?? Infinity
}
