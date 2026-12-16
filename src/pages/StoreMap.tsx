import { useState } from 'react'
import { Map as MapIcon } from 'lucide-react'
import { Card, metres } from '../components/ui'
import { MapLegend, StoreMapSvg, type MapRoute } from '../components/StoreMapSvg'
import { orders } from '../data/orders'
import { orderPlans, productIndex } from '../state/plans'
import { currentTarget, type SimState } from '../state/simulation'

type Mode = 'original' | 'optimized' | 'compare'
const ORIGINAL = '#f59e0b'
const OPTIMIZED = '#059669'

export function StoreMap({ state }: { state: SimState }) {
  const [orderId, setOrderId] = useState(state.session?.orderId ?? orders[0].id)
  const [mode, setMode] = useState<Mode>('optimized')
  const plans = orderPlans.get(orderId)!
  const target = state.session?.orderId === orderId ? currentTarget(state.session) : null
  const targetNode = target ? productIndex.get(target)!.node : null

  const routes: MapRoute[] = []
  if (mode !== 'optimized') routes.push({ path: plans.baseline.path, color: ORIGINAL, dashed: true, offset: mode === 'compare' ? -4 : 0 })
  if (mode !== 'original') routes.push({ path: plans.optimized.path, color: OPTIMIZED, offset: mode === 'compare' ? 4 : 0 })
  const shown = mode === 'original' ? plans.baseline : plans.optimized
  const diff = plans.savedPercent

  return (
    <div className="space-y-6">
      <Card
        title="Store floor plan"
        icon={MapIcon}
        action={
          <div className="flex flex-wrap gap-2">
            <select value={orderId} onChange={(e) => setOrderId(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm">
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id}
                </option>
              ))}
            </select>
            <div className="flex rounded-xl border border-slate-300 p-0.5 text-sm">
              {(['original', 'optimized', 'compare'] as Mode[]).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`rounded-lg px-3 py-1 capitalize ${mode === m ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                  {m === 'compare' ? 'Compare Routes' : `${m} Route`}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <StoreMapSvg routes={routes} stops={mode === 'compare' ? [] : shown.stops} picker={state.picker} target={targetNode} />
          </div>
        </div>
        <div className="mt-4">
          <MapLegend
            items={[
              { color: ORIGINAL, label: 'Original route', dashed: true },
              { color: OPTIMIZED, label: 'Optimized route (nearest-neighbour heuristic)' },
              { color: '#0f172a', label: 'Product location', dot: true },
              { color: '#0ea5e9', label: 'Picker', dot: true },
              { color: '#f59e0b', label: 'Current target', ring: true },
              { color: '#cbd5e1', label: 'Walking path / shelves' },
            ]}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Distances">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Original route</dt><dd className="font-semibold">{metres(plans.baseline.distance)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Optimized route</dt><dd className="font-semibold">{metres(plans.optimized.distance)}</dd></div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Difference</dt>
              <dd className={`font-semibold ${diff >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {diff >= 0 ? `${diff.toFixed(1)}% shorter` : `${Math.abs(diff).toFixed(1)}% longer`}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-slate-500">Optimized uses a nearest-neighbour heuristic; it is not guaranteed to be the shortest possible route.</p>
        </Card>
        <Card title={`Route sequence (${mode === 'original' ? 'original' : 'optimized'})`} className="lg:col-span-2">
          <ol className="grid gap-2 text-sm sm:grid-cols-2">
            {shown.stops.map((node, i) => (
              <li key={node} className={`rounded-xl border px-3 py-2 ${node === targetNode ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">{i + 1}</span>
                <span className="font-medium">{node}</span>
                <span className="text-slate-500"> · {shown.productOrder.filter((id) => productIndex.get(id)!.node === node).map((id) => productIndex.get(id)!.name).join(', ')}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-slate-500">Start → {shown.stops.join(' → ')} → Staging</p>
        </Card>
      </div>
    </div>
  )
}
