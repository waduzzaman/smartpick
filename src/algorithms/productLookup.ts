import type { Product } from '../types'
import { insertionSort } from './sorting'

/** Hash map index: build O(n), lookup O(1) average, space O(n). */
export function createProductIndex(list: Product[]): Map<string, Product> {
  const index = new Map<string, Product>()
  for (const p of list) index.set(p.id, p)
  return index
}

export interface SubstituteCandidate {
  product: Product
  score: number // lower = more similar
}

/** Relative price difference + relative size difference (1 if units differ). */
export function similarityScore(original: Product, candidate: Product): number {
  const priceDiff = Math.abs(candidate.price - original.price) / original.price
  const sizeDiff =
    candidate.unit === original.unit
      ? Math.abs(candidate.sizeValue - original.sizeValue) / original.sizeValue
      : 1
  return Math.round((priceDiff + sizeDiff) * 1000) / 1000
}

/**
 * Available products in the same category, ranked with insertion sort.
 * O(n) filter + O(c²) sort for c candidates (c is small). Returns at most `limit`.
 */
export function rankSubstitutes(original: Product, list: Product[], limit = 3): SubstituteCandidate[] {
  const candidates: SubstituteCandidate[] = []
  for (const p of list) {
    if (p.id !== original.id && p.category === original.category && p.available) {
      candidates.push({ product: p, score: similarityScore(original, p) })
    }
  }
  return insertionSort(candidates, (a, b) => a.score - b.score).slice(0, limit)
}
