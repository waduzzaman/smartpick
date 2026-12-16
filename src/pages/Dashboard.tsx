import { AlertTriangle, CheckCircle2, ClipboardList, Hourglass, PackageCheck, Play, RotateCcw, Route, SkipForward, Undo2 } from 'lucide-react'
import { Badge, Button, Card, ProgressBar, StatCard, metres } from '../components/ui'
import { formatTime, orders } from '../data/orders'
import { orderPlans } from '../state/plans'
import type { Action, SimState } from '../state/simulation'
import type { Page } from '../App'

export function Dashboard({ state, dispatch, go }: { state: SimState; dispatch: (a: Action) => void; go: (p: Page) => void }) {
  const statuses = Object.values(state.status)
  const completed = statuses.filter((s) => s === 'completed').length
  const pending = statuses.filter((s) => s === 'pending').length
  const next = state.heap.peek()
  const active = state.session

  // Planned savings across all orders (baseline minus nearest-neighbour heuristic).
  let baseline = 0
  let optimized = 0
  for (const p of orderPlans.values()) {
    baseline += p.baseline.distance
    optimized += p.optimized.distance
  }
  const saved = baseline - optimized
  const savedPct = baseline === 0 ? 0 : (saved / baseline) * 100

  const startPicking = () => {
    if (!active) dispatch({ type: 'START_NEXT' })
    go('picking')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total orders" value={orders.length} icon={ClipboardList} />
        <StatCard label="Pending orders" value={pending} icon={Hourglass} />
        <StatCard label="Completed orders" value={completed} icon={CheckCircle2} />
        <StatCard label="Picked items" value={state.metrics.picked} icon={PackageCheck} hint="Includes substitutes" />
        <StatCard label="Skipped items" value={state.metrics.skipped} icon={SkipForward} />
        <StatCard label="Recovered items" value={state.metrics.recovered} icon={Undo2} />
        <StatCard label="Exception items" value={state.metrics.exceptions} icon={AlertTriangle} />
        <StatCard label="Planned distance saved" value={metres(saved)} icon={Route} hint={`${savedPct.toFixed(1)}% vs. original order (heuristic)`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Next priority order" icon={ClipboardList}>
          {active ? (
            <p className="text-sm text-slate-600">
              Order <span className="font-semibold text-slate-900">{active.orderId}</span> is currently being picked.
            </p>
          ) : next ? (
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-slate-900">{next.id}</span>
                <Badge status="pending" />
              </div>
              <p className="text-slate-600">
                Customer {next.customer} · {next.items.length} items · due {formatTime(next.deadline)}
              </p>
              <p className="text-slate-500">
                Planned route: {metres(orderPlans.get(next.id)!.optimized.distance)} (original {metres(orderPlans.get(next.id)!.baseline.distance)})
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-600">All orders have been completed.</p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Button icon={Play} onClick={startPicking} disabled={!active && !next}>
              {active ? 'Continue Picking' : 'Start Picking'}
            </Button>
            <Button variant="secondary" icon={RotateCcw} onClick={() => dispatch({ type: 'RESET' })}>
              Reset Demo
            </Button>
          </div>
        </Card>

        <Card title="Progress" icon={CheckCircle2}>
          <div className="space-y-4 text-sm">
            <div>
              <div className="mb-1 flex justify-between text-slate-600">
                <span>Orders completed</span>
                <span>
                  {completed} / {orders.length}
                </span>
              </div>
              <ProgressBar value={completed} max={orders.length} />
            </div>
            {active && (
              <div>
                <div className="mb-1 flex justify-between text-slate-600">
                  <span>Active order {active.orderId}</span>
                  <span>
                    {Object.values(active.items).filter((i) => i.status !== 'pending' && i.status !== 'skipped').length} / {active.sequence.length} resolved
                  </span>
                </div>
                <ProgressBar value={Object.values(active.items).filter((i) => i.status !== 'pending' && i.status !== 'skipped').length} max={active.sequence.length} />
              </div>
            )}
            <p className="text-slate-500">Simulated clock: {formatTime(state.clock)}</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
