import { useReducer, useState } from 'react'
import { Boxes, ClipboardList, Cpu, LayoutDashboard, Map as MapIcon, ShoppingCart } from 'lucide-react'
import { createInitialState, reducer } from './state/simulation'
import { formatTime } from './data/orders'
import { Dashboard } from './pages/Dashboard'
import { StoreMap } from './pages/StoreMap'
import { Orders } from './pages/Orders'
import { Picking } from './pages/Picking'
import { Algorithms } from './pages/Algorithms'

export type Page = 'dashboard' | 'map' | 'orders' | 'picking' | 'algorithms'

const nav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'map', label: 'Store Map', icon: MapIcon },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'picking', label: 'Picking', icon: ShoppingCart },
  { id: 'algorithms', label: 'Algorithms', icon: Cpu },
] as const

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState)
  const [page, setPage] = useState<Page>('dashboard')
  const title = nav.find((n) => n.id === page)!.label

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <Brand />
        <nav className="flex-1 space-y-1 px-3">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${page === n.id ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </button>
          ))}
        </nav>
        <p className="p-4 text-xs text-slate-400">Educational simulation · fictional data</p>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white lg:hidden">
          <Brand />
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => setPage(n.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm ${page === n.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600">
              Simulated time {formatTime(state.clock)}
              {state.session ? ` · Active ${state.session.orderId}` : ''}
            </span>
          </div>
          {state.message && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800" role="status">
              {state.message}
            </div>
          )}
          {page === 'dashboard' && <Dashboard state={state} dispatch={dispatch} go={setPage} />}
          {page === 'map' && <StoreMap state={state} />}
          {page === 'orders' && <Orders state={state} dispatch={dispatch} go={setPage} />}
          {page === 'picking' && <Picking state={state} dispatch={dispatch} />}
          {page === 'algorithms' && <Algorithms />}
        </main>
      </div>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3 p-4 lg:p-5">
      <span className="rounded-xl bg-emerald-600 p-2 text-white">
        <Boxes className="h-5 w-5" />
      </span>
      <div>
        <div className="font-semibold leading-tight text-slate-900">SmartPick</div>
        <div className="text-xs text-slate-500">Intelligent Order Fulfillment</div>
      </div>
    </div>
  )
}
