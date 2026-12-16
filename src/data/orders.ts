import type { Order } from '../types'

const t = (h: number, m: number) => h * 60 + m

/** Fictional customer orders. O-1002 and O-1004 share a deadline to show stable tie-breaking. */
export const orders: Order[] = [
  { id: 'O-1001', customer: 'R. Patel', deadline: t(11, 0), arrival: 1, items: ['P05', 'P17', 'P09', 'P29', 'P21', 'P13', 'P26'] },
  { id: 'O-1002', customer: 'M. Chen', deadline: t(9, 30), arrival: 2, items: ['P02', 'P08', 'P22', 'P31', 'P15', 'P10'] },
  { id: 'O-1003', customer: 'S. Okafor', deadline: t(10, 15), arrival: 3, items: ['P01', 'P19', 'P27', 'P06', 'P32', 'P12', 'P24', 'P18'] },
  { id: 'O-1004', customer: 'L. Martin', deadline: t(9, 30), arrival: 4, items: ['P14', 'P25', 'P30', 'P04', 'P07'] },
  { id: 'O-1005', customer: 'A. Novak', deadline: t(12, 0), arrival: 5, items: ['P23', 'P11', 'P20', 'P03', 'P28', 'P16', 'P05', 'P10', 'P31'] },
  { id: 'O-1006', customer: 'J. Romero', deadline: t(10, 45), arrival: 6, items: ['P29', 'P02', 'P13', 'P24', 'P09', 'P26'] },
]

export const SHIFT_START = t(8, 0)

export function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.floor(minutes % 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
