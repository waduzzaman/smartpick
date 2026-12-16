import { ClipboardList, Network, Play } from 'lucide-react'
import { Badge, Button, Card, EmptyState } from '../components/ui'
import { formatTime, orders } from '../data/orders'
import type { Action, SimState } from '../state/simulation'
import type { Order } from '../types'
import type { Page } from '../App'

function HeapTree({ heap }: { heap: Order[] }) {
  if (heap.length === 0) return <EmptyState icon={Network} title="Heap is empty" text="Every order has been extracted from the priority queue." />
  const levels = Math.floor(Math.log2(heap.length)) + 1
  const width = 720
  const height = levels * 90 + 20
  const pos = (i: number) => {
    const level = Math.floor(Math.log2(i + 1))
    const indexInLevel = i - (2 ** level - 1)
    const slots = 2 ** level
    return { x: ((indexInLevel + 0.5) / slots) * width, y: 45 + level * 90 }
  }
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="MinHeap tree">
      {heap.map((_, i) => {
        if (i === 0) return null
        const a = pos(i)
        const b = pos(Math.floor((i - 1) / 2))
        return <line key={`e${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#cbd5e1" strokeWidth="2" />
      })}
      {heap.map((o, i) => {
        const { x, y } = pos(i)
        return (
          <g key={o.id}>
            <rect x={x - 52} y={y - 24} width="104" height="48" rx="10" fill={i === 0 ? '#059669' : 'white'} stroke={i === 0 ? '#059669' : '#cbd5e1'} />
            <text x={x} y={y - 4} textAnchor="middle" className={`text-[13px] font-semibold ${i === 0 ? 'fill-white' : 'fill-slate-900'}`}>{o.id}</text>
            <text x={x} y={y + 13} textAnchor="middle" className={`text-[11px] ${i === 0 ? 'fill-emerald-50' : 'fill-slate-500'}`}>
              [{i}] due {formatTime(o.deadline)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function Orders({ state, dispatch, go }: { state: SimState; dispatch: (a: Action) => void; go: (p: Page) => void }) {
  const next = state.heap.peek()
  return (
    <div className="space-y-6">
      <Card
        title="Customer orders"
        icon={ClipboardList}
        action={
          <Button
            icon={Play}
            disabled={!!state.session || !next}
            onClick={() => {
              dispatch({ type: 'START_NEXT' })
              go('picking')
            }}
            title={state.session ? 'Finish the active order first' : undefined}
          >
            Process highest priority
          </Button>
        }
      >
        {state.session && <p className="mb-3 rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-700">Order {state.session.orderId} is active. Finish it before starting another.</p>}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="py-2 pr-4 font-medium">Order ID</th>
                <th className="py-2 pr-4 font-medium">Customer</th>
                <th className="py-2 pr-4 font-medium">Arrival #</th>
                <th className="py-2 pr-4 font-medium">Deadline</th>
                <th className="py-2 pr-4 font-medium">Items</th>
                <th className="py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className={`border-b border-slate-100 ${next?.id === o.id && !state.session ? 'bg-emerald-50/60' : ''}`}>
                  <td className="py-2.5 pr-4 font-medium">{o.id}</td>
                  <td className="py-2.5 pr-4">{o.customer}</td>
                  <td className="py-2.5 pr-4">{o.arrival}</td>
                  <td className="py-2.5 pr-4">{formatTime(o.deadline)}</td>
                  <td className="py-2.5 pr-4">{o.items.length}</td>
                  <td className="py-2.5"><Badge status={state.status[o.id]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="MinHeap priority queue (array order shown as [index])" icon={Network}>
        <HeapTree heap={state.heap.toArray()} />
        <p className="mt-3 text-xs text-slate-500">Root = earliest deadline. Equal deadlines are ordered by arrival sequence. Each parent is ≤ its children.</p>
      </Card>
    </div>
  )
}
