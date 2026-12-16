import { useMemo, useState } from 'react'
import { ArrowDownUp, BookOpen, Network, Route, Search } from 'lucide-react'
import { Badge, Card, metres } from '../components/ui'
import { bfs, isConnected } from '../algorithms/graph'
import { mergeSort } from '../algorithms/sorting'
import { products } from '../data/products'
import { orders } from '../data/orders'
import { START, storeGraph } from '../data/store'
import { orderPlans, productIndex } from '../state/plans'
import type { Product } from '../types'

const info = [
  { name: 'Binary MinHeap', purpose: 'Order priority queue (earliest deadline, arrival tie-break) and Dijkstra frontier.', time: 'insert / extractMin O(log n), peek O(1)', space: 'O(n)', pros: 'Fast access to the most urgent order.', cons: 'Searching for an arbitrary item is O(n).' },
  { name: 'Adjacency-list graph + BFS', purpose: 'Models walking paths; BFS checks every location is reachable.', time: 'BFS O(V + E)', space: 'O(V + E)', pros: 'Compact for sparse store layouts.', cons: 'BFS ignores distances (unweighted).' },
  { name: 'Dijkstra shortest path', purpose: 'Shortest walking distance and path between two locations.', time: 'O((V + E) log V)', space: 'O(V + E) worst case – lazy deletion keeps duplicate heap entries', pros: 'Exact shortest paths with non-negative weights.', cons: 'Does not work with negative weights; one source per run.' },
  { name: 'Nearest-neighbour route', purpose: 'Orders pick locations by always walking to the closest remaining one.', time: 'O(k · (V + E) log V + k²): Dijkstra from each stop plus remaining-stop scans (k ≤ V)', space: 'O(V + E + kV + n), including the stored full path', pros: 'Simple and usually much shorter than the original order.', cons: 'Greedy heuristic – not guaranteed optimal (TSP is NP-hard).' },
  { name: 'FIFO recovery queue', purpose: 'Revisits skipped items in the order they were skipped.', time: 'enqueue / dequeue O(1)', space: 'O(n)', pros: 'Head index avoids O(n) array shifting.', cons: 'Dequeued slots are not reclaimed until reset.' },
  { name: 'Map product lookup', purpose: 'Find a product by its ID.', time: 'O(1) average lookup, O(n) build', space: 'O(n)', pros: 'Constant-time access by key.', cons: 'No ordering; extra memory for the index.' },
  { name: 'Insertion sort', purpose: 'Ranks substitute candidates by price and size similarity.', time: 'O(n²) worst, O(n) best', space: 'O(1) extra (in-place on a copy)', pros: 'Very fast for tiny, nearly sorted lists; stable.', cons: 'Slow for large inputs.' },
  { name: 'Merge sort', purpose: 'Sorts the full inventory by price or name.', time: 'O(n log n) all cases', space: 'O(n)', pros: 'Predictable performance; stable.', cons: 'Needs extra memory for merging.' },
]

type SortKey = 'price' | 'name'

export function Algorithms() {
  const [sortKey, setSortKey] = useState<SortKey>('price')
  const [asc, setAsc] = useState(true)
  const [query, setQuery] = useState('P05')

  const visited = bfs(storeGraph, START)
  const connected = isConnected(storeGraph)
  const sorted = useMemo(() => {
    const dir = asc ? 1 : -1
    const cmp = sortKey === 'price' ? (a: Product, b: Product) => (a.price - b.price) * dir : (a: Product, b: Product) => a.name.localeCompare(b.name) * dir
    return mergeSort(products, cmp)
  }, [sortKey, asc])
  const found = productIndex.get(query.trim().toUpperCase())

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {info.map((a) => (
          <div key={a.name} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold"><BookOpen className="h-4 w-4 text-emerald-600" />{a.name}</h3>
            <p className="mt-2 text-slate-600">{a.purpose}</p>
            <dl className="mt-3 space-y-1 text-xs">
              <div><dt className="inline text-slate-500">Time: </dt><dd className="inline font-medium">{a.time}</dd></div>
              <div><dt className="inline text-slate-500">Space: </dt><dd className="inline font-medium">{a.space}</dd></div>
              <div><dt className="inline text-emerald-700">+ </dt><dd className="inline">{a.pros}</dd></div>
              <div><dt className="inline text-rose-600">− </dt><dd className="inline">{a.cons}</dd></div>
            </dl>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Store connectivity (BFS)" icon={Network}>
          <p className="text-sm">
            BFS from Start reached <span className="font-semibold">{visited.length}</span> of <span className="font-semibold">{storeGraph.vertexCount}</span> vertices across {storeGraph.edgeCount} walking paths.{' '}
            <Badge status={connected ? 'completed' : 'exception'} /> {connected ? 'Store is fully connected.' : 'Store is NOT connected.'}
          </p>
          <p className="mt-3 break-words text-xs text-slate-500">Visit order: {visited.join(' → ')}</p>
        </Card>

        <Card title="Product ID search (Map)" icon={Search}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. P12" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          {found ? (
            <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
              <div className="flex justify-between"><span className="font-semibold">{found.name}</span><Badge status={found.available ? 'available' : 'unavailable'} /></div>
              <p className="text-slate-500">{found.category} · {found.size} · ${found.price.toFixed(2)} · Aisle {found.aisle}, location {found.node}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">{query.trim() ? 'No product with that ID.' : 'Enter a product ID (P01–P32).'}</p>
          )}
        </Card>
      </div>

      <Card title="Baseline vs. optimized routes" icon={Route}>
        <p className="mb-3 text-sm text-slate-600">
          Baseline groups products at the same node into one stop and visits stops in the order each location first appears in the
          order's product list. Optimized uses the nearest-neighbour heuristic. Both start at Start and end at Staging.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="py-2 pr-4 font-medium">Order</th>
                <th className="py-2 pr-4 font-medium">Stops</th>
                <th className="py-2 pr-4 font-medium">Original order</th>
                <th className="py-2 pr-4 font-medium">Nearest-neighbour</th>
                <th className="py-2 font-medium">Difference</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const p = orderPlans.get(o.id)!
                return (
                  <tr key={o.id} className="border-b border-slate-100">
                    <td className="py-2 pr-4 font-medium">{o.id}</td>
                    <td className="py-2 pr-4">{p.optimized.stops.length}</td>
                    <td className="py-2 pr-4">{metres(p.baseline.distance)}</td>
                    <td className="py-2 pr-4">{metres(p.optimized.distance)}</td>
                    <td className={`py-2 font-medium ${p.saved >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {p.saved >= 0 ? '−' : '+'}{metres(Math.abs(p.saved))} ({Math.abs(p.savedPercent).toFixed(1)}% {p.saved >= 0 ? 'shorter' : 'longer'})
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-semibold">Nearest-neighbour limitations</p>
          <p className="mt-1">
            The greedy choice only looks one step ahead. It can leave a far-away location until last and force a long walk back, so results depend on
            the layout and are not guaranteed to be optimal or even shorter than the original order. Finding the true optimum is the Travelling
            Salesperson Problem, which is NP-hard; every figure above is computed live from Dijkstra on the current store graph.
          </p>
        </div>
      </Card>

      <Card
        title="Inventory (merge sort)"
        icon={ArrowDownUp}
        action={
          <div className="flex gap-2 text-sm">
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} className="rounded-xl border border-slate-300 bg-white px-3 py-1.5">
              <option value="price">Sort by price</option>
              <option value="name">Sort by name</option>
            </select>
            <button onClick={() => setAsc((v) => !v)} className="rounded-xl border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
              {asc ? 'Ascending' : 'Descending'}
            </button>
          </div>
        }
      >
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="py-2 pr-4 font-medium">ID</th>
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 font-medium">Category</th>
                <th className="py-2 pr-4 font-medium">Size</th>
                <th className="py-2 pr-4 font-medium">Location</th>
                <th className="py-2 pr-4 font-medium">Price</th>
                <th className="py-2 font-medium">Stock</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id} className="border-b border-slate-100">
                  <td className="py-1.5 pr-4 text-slate-500">{p.id}</td>
                  <td className="py-1.5 pr-4 font-medium">{p.name}</td>
                  <td className="py-1.5 pr-4">{p.category}</td>
                  <td className="py-1.5 pr-4">{p.size}</td>
                  <td className="py-1.5 pr-4">{p.node}</td>
                  <td className="py-1.5 pr-4">${p.price.toFixed(2)}</td>
                  <td className="py-1.5"><Badge status={p.available ? 'available' : 'unavailable'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
