import { MinHeap } from '../algorithms/minHeap'
import { RecoveryQueue } from '../algorithms/recoveryQueue'
import { rankSubstitutes } from '../algorithms/productLookup'
import { round } from '../algorithms/routePlanner'
import { orders as allOrders, SHIFT_START } from '../data/orders'
import { products } from '../data/products'
import { START, STAGING } from '../data/store'
import type { Order, OrderStatus } from '../types'
import { orderIndex, orderPlans, productIndex, walkingDistance } from './plans'

export type ItemStatus = 'pending' | 'picked' | 'skipped' | 'recovered' | 'substituted' | 'exception'

export interface ItemState {
  status: ItemStatus
  substituteId?: string
}

export interface Session {
  orderId: string
  sequence: string[] // product IDs in optimized route order
  index: number
  phase: 'picking' | 'recovery'
  queue: RecoveryQueue<string>
  recoveryCurrent: string | null
  items: Record<string, ItemState>
  walked: number
}

export interface Summary {
  orderId: string
  walked: number
  plannedBaseline: number
  plannedOptimized: number
  picked: number
  substituted: number
  recovered: number
  exceptions: number
  finishedAt: number
  onTime: boolean
}

export interface Metrics {
  picked: number
  skipped: number
  recovered: number
  exceptions: number
}

export interface SimState {
  status: Record<string, OrderStatus>
  heap: MinHeap<Order>
  session: Session | null
  summaries: Summary[]
  lastSummary: Summary | null
  picker: string
  clock: number // simulated minutes
  metrics: Metrics
  message: string | null
}

export type Action =
  | { type: 'START_NEXT' }
  | { type: 'PICK' }
  | { type: 'SKIP' }
  | { type: 'SUBSTITUTE'; productId: string }
  | { type: 'RECOVER' }
  | { type: 'EXCEPTION' }
  | { type: 'RESET' }

/** Earliest deadline first; equal deadlines keep original arrival order. */
export const orderPriority = (a: Order, b: Order) => a.deadline - b.deadline || a.arrival - b.arrival

const WALK_METRES_PER_MIN = 50 // pushing a cart (3 km/h)
const ACTION_MINUTES = 0.5

export function createInitialState(): SimState {
  const heap = new MinHeap<Order>(orderPriority)
  const status: Record<string, OrderStatus> = {}
  for (const o of allOrders) {
    heap.insert(o)
    status[o.id] = 'pending'
  }
  return {
    status,
    heap,
    session: null,
    summaries: [],
    lastSummary: null,
    picker: START,
    clock: SHIFT_START,
    metrics: { picked: 0, skipped: 0, recovered: 0, exceptions: 0 },
    message: null,
  }
}

/** Product the picker is currently working on, or null. */
export function currentTarget(session: Session | null): string | null {
  if (!session) return null
  return session.phase === 'picking' ? session.sequence[session.index] ?? null : session.recoveryCurrent
}

/** Move the picker along the shortest path and advance the simulated clock. */
function walk(state: SimState, session: Session, node: string): void {
  const d = walkingDistance(state.picker, node)
  session.walked = round(session.walked + d)
  state.clock += d / WALK_METRES_PER_MIN
  state.picker = node
}

function finishOrder(state: SimState, session: Session): void {
  walk(state, session, STAGING)
  const plans = orderPlans.get(session.orderId)!
  const values = Object.values(session.items)
  const count = (s: ItemStatus) => values.filter((v) => v.status === s).length
  const summary: Summary = {
    orderId: session.orderId,
    walked: session.walked,
    plannedBaseline: plans.baseline.distance,
    plannedOptimized: plans.optimized.distance,
    picked: count('picked'),
    substituted: count('substituted'),
    recovered: count('recovered'),
    exceptions: count('exception'),
    finishedAt: state.clock,
    onTime: state.clock <= orderIndex.get(session.orderId)!.deadline,
  }
  state.status = { ...state.status, [session.orderId]: 'completed' }
  state.summaries = [...state.summaries, summary]
  state.lastSummary = summary
  state.session = null
  state.message = `Order ${session.orderId} completed and delivered to staging.`
}

/** Move to the next item; switch to recovery mode or finish when needed. */
function advance(state: SimState, session: Session): void {
  if (session.phase === 'picking') {
    session.index++
    if (session.index < session.sequence.length) return
    session.phase = 'recovery'
  }
  session.recoveryCurrent = session.queue.dequeue() ?? null
  if (session.recoveryCurrent === null) finishOrder(state, session)
}

export function reducer(prev: SimState, action: Action): SimState {
  if (action.type === 'RESET') return createInitialState()

  if (action.type === 'START_NEXT') {
    if (prev.session) return { ...prev, message: 'Finish the active order before starting another.' }
    const heap = prev.heap.clone()
    const order = heap.extractMin()
    if (!order) return { ...prev, message: 'All orders are completed.' }
    const sequence = orderPlans.get(order.id)!.optimized.productOrder
    const items: Record<string, ItemState> = {}
    for (const id of sequence) items[id] = { status: 'pending' }
    return {
      ...prev,
      heap,
      status: { ...prev.status, [order.id]: 'active' },
      picker: START,
      lastSummary: null,
      message: `Started ${order.id} (earliest deadline).`,
      session: { orderId: order.id, sequence, index: 0, phase: 'picking', queue: new RecoveryQueue(), recoveryCurrent: null, items, walked: 0 },
    }
  }

  if (!prev.session) return prev
  const target = currentTarget(prev.session)
  if (!target) return prev
  const product = productIndex.get(target)!

  // Work on copies so the previous state is never mutated.
  const state: SimState = { ...prev, metrics: { ...prev.metrics }, message: null }
  const session: Session = { ...prev.session, items: { ...prev.session.items }, queue: prev.session.queue.clone() }
  state.session = session
  const inRecovery = session.phase === 'recovery'

  switch (action.type) {
    case 'PICK':
    case 'RECOVER': {
      if ((action.type === 'PICK') === inRecovery) return prev
      if (!product.available) return { ...prev, message: `${product.name} is unavailable and cannot be picked.` }
      walk(state, session, product.node)
      state.clock += ACTION_MINUTES
      session.items[target] = { status: inRecovery ? 'recovered' : 'picked' }
      state.metrics.picked++
      if (inRecovery) state.metrics.recovered++
      break
    }
    case 'SKIP': {
      if (inRecovery) return { ...prev, message: 'Items cannot be skipped twice.' }
      walk(state, session, product.node)
      session.queue.enqueue(target)
      session.items[target] = { status: 'skipped' }
      state.metrics.skipped++
      break
    }
    case 'SUBSTITUTE': {
      if (product.available) return { ...prev, message: 'Substitutes are only offered for unavailable products.' }
      const allowed = rankSubstitutes(product, products).some((c) => c.product.id === action.productId)
      if (!allowed) return prev
      walk(state, session, product.node) // check the original shelf first
      walk(state, session, productIndex.get(action.productId)!.node)
      state.clock += ACTION_MINUTES
      session.items[target] = { status: 'substituted', substituteId: action.productId }
      state.metrics.picked++
      if (inRecovery) state.metrics.recovered++
      break
    }
    case 'EXCEPTION': {
      if (!inRecovery) return prev
      walk(state, session, product.node)
      session.items[target] = { status: 'exception' }
      state.metrics.exceptions++
      break
    }
  }
  advance(state, session)
  return state
}
