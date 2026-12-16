import { describe, expect, it } from 'vitest'
import { createInitialState, currentTarget, reducer, type SimState } from './simulation'
import { productIndex } from './plans'
import { STAGING } from '../data/store'

describe('Picking and recovery lifecycle', () => {
  it('runs an order through skip, recovery, substitute, exception and completion', () => {
    let s: SimState = reducer(createInitialState(), { type: 'START_NEXT' })
    expect(s.session?.orderId).toBe('O-1002')
    expect(reducer(s, { type: 'START_NEXT' }).session?.orderId).toBe('O-1002') // no second active order

    const sequence = s.session!.sequence
    // Skip the first two items (available ones = accidental skip), pick the rest.
    s = reducer(s, { type: 'SKIP' })
    s = reducer(s, { type: 'SKIP' })
    while (s.session?.phase === 'picking') s = reducer(s, { type: 'PICK' })
    expect(s.session?.phase).toBe('recovery')
    expect(currentTarget(s.session)).toBe(sequence[0]) // FIFO
    expect(reducer(s, { type: 'SKIP' }).session?.queue.size).toBe(s.session!.queue.size) // no second skip

    s = reducer(s, { type: 'RECOVER' })
    expect(currentTarget(s.session)).toBe(sequence[1])
    s = reducer(s, { type: 'EXCEPTION' })

    expect(s.session).toBeNull()
    expect(s.status['O-1002']).toBe('completed')
    expect(s.picker).toBe(STAGING)
    expect(s.metrics).toEqual({ picked: sequence.length - 1, skipped: 2, recovered: 1, exceptions: 1 })
    expect(s.lastSummary!.walked).toBeGreaterThan(0)
  })

  it('blocks picking unavailable items and allows confirmed substitutes', () => {
    let s = reducer(createInitialState(), { type: 'START_NEXT' }) // O-1002
    s = reducer(s, { type: 'START_NEXT' }) // blocked
    while (s.session) s = reducer(s, { type: 'PICK' }) // O-1002 is fully available
    s = reducer(s, { type: 'START_NEXT' }) // O-1004
    expect(s.session?.orderId).toBe('O-1004')
    s = reducer(s, { type: 'RESET' })
    // O-1003 contains unavailable P01 (Gala Apples)
    s = reducer(s, { type: 'START_NEXT' })
    while (s.session) s = reducer(s, { type: 'PICK' })
    s = reducer(s, { type: 'START_NEXT' })
    while (s.session) s = reducer(s, { type: 'PICK' })
    s = reducer(s, { type: 'START_NEXT' })
    expect(s.session?.orderId).toBe('O-1003')
    while (currentTarget(s.session) !== 'P01') s = reducer(s, { type: 'PICK' })
    const blocked = reducer(s, { type: 'PICK' })
    expect(currentTarget(blocked.session)).toBe('P01')
    expect(productIndex.get('P01')!.available).toBe(false)
    s = reducer(s, { type: 'SUBSTITUTE', productId: 'P03' })
    expect(s.session!.items['P01']).toEqual({ status: 'substituted', substituteId: 'P03' })
  })
})
