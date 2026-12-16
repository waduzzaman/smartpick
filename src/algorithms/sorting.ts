import type { Comparator } from './minHeap'

/**
 * Insertion sort – returns a new sorted array (stable).
 * Time O(n²) worst, O(n) when nearly sorted; space O(n) for the copy.
 * Good for the tiny substitute candidate lists.
 */
export function insertionSort<T>(input: T[], compare: Comparator<T>): T[] {
  const arr = [...input]
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i]
    let j = i - 1
    while (j >= 0 && compare(arr[j], key) > 0) {
      arr[j + 1] = arr[j]
      j--
    }
    arr[j + 1] = key
  }
  return arr
}

/**
 * Merge sort – divide in halves, sort each, merge (stable).
 * Time O(n log n) in all cases, space O(n).
 */
export function mergeSort<T>(input: T[], compare: Comparator<T>): T[] {
  if (input.length <= 1) return [...input]
  const mid = Math.floor(input.length / 2)
  const left = mergeSort(input.slice(0, mid), compare)
  const right = mergeSort(input.slice(mid), compare)
  const merged: T[] = []
  let i = 0
  let j = 0
  while (i < left.length && j < right.length) {
    // <= keeps equal elements in original order (stability)
    if (compare(left[i], right[j]) <= 0) merged.push(left[i++])
    else merged.push(right[j++])
  }
  while (i < left.length) merged.push(left[i++])
  while (j < right.length) merged.push(right[j++])
  return merged
}
