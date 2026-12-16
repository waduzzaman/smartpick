/**
 * FIFO queue for skipped items, implemented with an array and a head index
 * (dequeue just advances head – no O(n) shift).
 * Duplicates are rejected and every item may only be queued once,
 * so each skipped item gets exactly one retry.
 * enqueue / dequeue / peek: O(1), space O(n).
 */
export class RecoveryQueue<T> {
  private items: T[] = []
  private head = 0
  private everQueued = new Set<T>()

  /** Returns false if the item is already queued or was queued before. */
  enqueue(item: T): boolean {
    if (this.everQueued.has(item)) return false
    this.everQueued.add(item)
    this.items.push(item)
    return true
  }

  dequeue(): T | undefined {
    if (this.isEmpty()) return undefined
    return this.items[this.head++]
  }

  peek(): T | undefined {
    return this.isEmpty() ? undefined : this.items[this.head]
  }

  isEmpty(): boolean {
    return this.head >= this.items.length
  }

  get size(): number {
    return this.items.length - this.head
  }

  /** Items still waiting, front first. */
  toArray(): T[] {
    return this.items.slice(this.head)
  }

  clone(): RecoveryQueue<T> {
    const copy = new RecoveryQueue<T>()
    copy.items = [...this.items]
    copy.head = this.head
    copy.everQueued = new Set(this.everQueued)
    return copy
  }
}
