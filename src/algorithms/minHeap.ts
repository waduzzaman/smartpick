/**
 * Generic binary MinHeap stored in an array.
 * Parent of i is (i-1)/2, children are 2i+1 and 2i+2.
 * insert / extractMin: O(log n), peek: O(1), space: O(n).
 */
export type Comparator<T> = (a: T, b: T) => number

export class MinHeap<T> {
  private data: T[] = []
  private readonly compare: Comparator<T>

  constructor(compare: Comparator<T>) {
    this.compare = compare
  }

  get size(): number {
    return this.data.length
  }

  isEmpty(): boolean {
    return this.data.length === 0
  }

  /** O(1) */
  peek(): T | undefined {
    return this.data[0]
  }

  /** O(log n): append then bubble up. */
  insert(value: T): void {
    this.data.push(value)
    let i = this.data.length - 1
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (this.compare(this.data[i], this.data[parent]) >= 0) break
      this.swap(i, parent)
      i = parent
    }
  }

  /** O(log n): move last to root then sift down. */
  extractMin(): T | undefined {
    if (this.data.length === 0) return undefined
    const min = this.data[0]
    const last = this.data.pop() as T
    if (this.data.length > 0) {
      this.data[0] = last
      this.siftDown(0)
    }
    return min
  }

  /** Copy of the internal array in heap (level) order. O(n) */
  toArray(): T[] {
    return [...this.data]
  }

  /** Shallow copy, used so React state stays immutable. O(n) */
  clone(): MinHeap<T> {
    const copy = new MinHeap<T>(this.compare)
    copy.data = [...this.data]
    return copy
  }

  private siftDown(i: number): void {
    const n = this.data.length
    for (;;) {
      const left = 2 * i + 1
      const right = left + 1
      let smallest = i
      if (left < n && this.compare(this.data[left], this.data[smallest]) < 0) smallest = left
      if (right < n && this.compare(this.data[right], this.data[smallest]) < 0) smallest = right
      if (smallest === i) return
      this.swap(i, smallest)
      i = smallest
    }
  }

  private swap(a: number, b: number): void {
    const tmp = this.data[a]
    this.data[a] = this.data[b]
    this.data[b] = tmp
  }
}
