import { useState } from 'react'
import { AlertTriangle, CheckCircle2, PackageCheck, Play, Repeat, Search, ShoppingBasket, SkipForward, Undo2 } from 'lucide-react'
import { Badge, Button, Card, EmptyState, ProgressBar, metres } from '../components/ui'
import { StoreMapSvg } from '../components/StoreMapSvg'
import { rankSubstitutes } from '../algorithms/productLookup'
import { products } from '../data/products'
import { formatTime } from '../data/orders'
import { orderIndex, orderPlans, productIndex } from '../state/plans'
import { currentTarget, type Action, type Session, type SimState, type Summary } from '../state/simulation'

function SummaryCard({ summary }: { summary: Summary }) {
  const rows: [string, string | number][] = [
    ['Picked', summary.picked],
    ['Recovered', summary.recovered],
    ['Substituted', summary.substituted],
    ['Exceptions', summary.exceptions],
    ['Actual walking distance', metres(summary.walked)],
    ['Planned (optimized) estimate', metres(summary.plannedOptimized)],
    ['Planned (original order) estimate', metres(summary.plannedBaseline)],
    ['Finished at (simulated)', formatTime(summary.finishedAt)],
  ]
  return (
    <Card title={`Order ${summary.orderId} summary`} icon={CheckCircle2}>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2">
            <dt className="text-slate-500">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-3 text-sm font-medium ${summary.onTime ? 'text-emerald-600' : 'text-rose-600'}`}>
        {summary.onTime ? 'Completed before the deadline.' : 'Completed after the deadline.'}
      </p>
      <p className="mt-1 text-xs text-slate-500">Actual distance includes skip and recovery visits, substitute detours and the final walk to staging.</p>
    </Card>
  )
}

function SubstitutePanel({ productId, dispatch }: { productId: string; dispatch: (a: Action) => void }) {
  const [selected, setSelected] = useState<string | null>(null)
  const candidates = rankSubstitutes(productIndex.get(productId)!, products)
  if (candidates.length === 0) return <p className="text-sm text-slate-500">No available substitutes in this category.</p>
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">Ranked by insertion sort on price difference + size similarity (lower score = closer match).</p>
      {candidates.map(({ product, score }) => (
        <label key={product.id} className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-sm ${selected === product.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'}`}>
          <span className="flex items-center gap-2">
            <input type="radio" name="sub" checked={selected === product.id} onChange={() => setSelected(product.id)} className="accent-emerald-600" />
            <span>
              <span className="font-medium">{product.name}</span>
              <span className="text-slate-500"> · {product.size} · ${product.price.toFixed(2)} · {product.node}</span>
            </span>
          </span>
          <span className="text-xs text-slate-500">score {score.toFixed(3)}</span>
        </label>
      ))}
      <Button icon={Repeat} disabled={!selected} onClick={() => selected && dispatch({ type: 'SUBSTITUTE', productId: selected })}>
        Confirm Substitute
      </Button>
    </div>
  )
}

function ActiveSession({ session, state, dispatch }: { session: Session; state: SimState; dispatch: (a: Action) => void }) {
  const [showSubs, setShowSubs] = useState(false)
  const target = currentTarget(session)!
  const product = productIndex.get(target)!
  const order = orderIndex.get(session.orderId)!
  const recovery = session.phase === 'recovery'
  const resolved = Object.values(session.items).filter((i) => i.status !== 'pending' && i.status !== 'skipped').length
  const remaining = session.sequence.slice(session.index + (recovery ? 0 : 1))

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <div className="space-y-6 xl:col-span-3">
        <Card title={`Order ${order.id} · ${order.customer}`} icon={ShoppingBasket} action={<Badge status={recovery ? 'skipped' : 'active'} />}>
          {recovery && (
            <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Recovery mode: revisiting skipped items in FIFO order ({session.queue.size} more waiting). Items cannot be skipped again.
            </p>
          )}
          <div className="mb-4">
            <div className="mb-1 flex justify-between text-sm text-slate-600">
              <span>{resolved} of {session.sequence.length} items resolved</span>
              <span>Due {formatTime(order.deadline)} · clock {formatTime(state.clock)}</span>
            </div>
            <ProgressBar value={resolved} max={session.sequence.length} />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">{recovery ? 'Recovery item' : 'Current product'} · {product.id}</p>
                <h3 className="text-xl font-semibold text-slate-900">{product.name}</h3>
                <p className="text-sm text-slate-500">{product.category} · {product.size}</p>
              </div>
              <Badge status={product.available ? 'available' : 'unavailable'} />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div><dt className="text-slate-500">Aisle</dt><dd className="font-semibold">{product.aisle}</dd></div>
              <div><dt className="text-slate-500">Location</dt><dd className="font-semibold">{product.node}</dd></div>
              <div><dt className="text-slate-500">Price</dt><dd className="font-semibold">${product.price.toFixed(2)}</dd></div>
            </dl>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {recovery ? (
              <>
                <Button icon={Undo2} disabled={!product.available} onClick={() => dispatch({ type: 'RECOVER' })}>Recover Item</Button>
                <Button variant="secondary" icon={Search} disabled={product.available} onClick={() => setShowSubs((v) => !v)}>Accept Substitute</Button>
                <Button variant="danger" icon={AlertTriangle} onClick={() => dispatch({ type: 'EXCEPTION' })}>Send to Exception</Button>
              </>
            ) : (
              <>
                <Button icon={PackageCheck} disabled={!product.available} onClick={() => dispatch({ type: 'PICK' })}>Pick Item</Button>
                <Button variant="warning" icon={SkipForward} onClick={() => dispatch({ type: 'SKIP' })}>Skip Item</Button>
                <Button variant="secondary" icon={Search} disabled={product.available} onClick={() => setShowSubs((v) => !v)}>Find Substitute</Button>
              </>
            )}
          </div>
          {!product.available && <p className="mt-2 text-xs text-rose-600">Unavailable products cannot be picked directly. Skip, substitute{recovery ? ' or send to exception' : ''}.</p>}
          {showSubs && !product.available && (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <SubstitutePanel productId={target} dispatch={dispatch} />
            </div>
          )}
        </Card>
        <Card title="Picker location">
          <StoreMapSvg routes={[{ path: orderPlans.get(order.id)!.optimized.path, color: '#059669' }]} picker={state.picker} target={product.node} />
          <p className="mt-2 text-xs text-slate-500">Actual walked so far: {metres(session.walked)} · planned estimate {metres(orderPlans.get(order.id)!.optimized.distance)}</p>
        </Card>
      </div>
      <div className="space-y-6 xl:col-span-2">
        <Card title="Recovery queue (FIFO)">
          {session.queue.size === 0 ? (
            <p className="text-sm text-slate-500">No items waiting.</p>
          ) : (
            <ol className="space-y-1 text-sm">
              {session.queue.toArray().map((id, i) => (
                <li key={id} className="rounded-lg bg-amber-50 px-3 py-1.5">{i === 0 ? 'Front → ' : ''}{productIndex.get(id)!.name}</li>
              ))}
            </ol>
          )}
        </Card>
        <Card title="Items (optimized route order)">
          <ul className="space-y-1.5 text-sm">
            {session.sequence.map((id) => {
              const item = session.items[id]
              const p = productIndex.get(id)!
              return (
                <li key={id} className={`flex items-center justify-between rounded-lg px-3 py-1.5 ${id === target ? 'bg-emerald-50 ring-1 ring-emerald-300' : ''}`}>
                  <span>
                    {p.name} <span className="text-slate-400">({p.node})</span>
                    {item.substituteId && <span className="block text-xs text-violet-600">→ {productIndex.get(item.substituteId)!.name}</span>}
                  </span>
                  <Badge status={item.status} />
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-xs text-slate-500">{recovery ? 'Normal picking finished.' : `${remaining.length} item(s) remaining after this one.`}</p>
        </Card>
      </div>
    </div>
  )
}

export function Picking({ state, dispatch }: { state: SimState; dispatch: (a: Action) => void }) {
  const { session } = state
  if (session) return <ActiveSession key={currentTarget(session)} session={session} state={state} dispatch={dispatch} />
  const next = state.heap.peek()
  return (
    <div className="space-y-6">
      {state.lastSummary && <SummaryCard summary={state.lastSummary} />}
      <EmptyState
        icon={ShoppingBasket}
        title={next ? 'No active order' : 'All orders completed'}
        text={next ? `The next priority order is ${next.id} (due ${formatTime(next.deadline)}).` : 'Reset the demo from the dashboard to run the simulation again.'}
      >
        {next && <Button icon={Play} onClick={() => dispatch({ type: 'START_NEXT' })}>Start {next.id}</Button>}
      </EmptyState>
    </div>
  )
}
