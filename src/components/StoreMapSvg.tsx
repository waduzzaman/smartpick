import { PersonStanding } from 'lucide-react'
import { AISLES, AISLE_X, SHELF_ROWS, START, STAGING, nodeById, storeGraph, storeNodes } from '../data/store'
import { products } from '../data/products'

export interface MapRoute {
  path: string[]
  color: string
  dashed?: boolean
  offset?: number // small shift so two overlapping routes stay visible
}

interface Props {
  routes?: MapRoute[]
  stops?: string[] // numbered stop markers
  picker: string
  target?: string | null
}

const productNodes = new Set(products.map((p) => p.node))
const edges = storeGraph.edges()
const pt = (id: string) => nodeById.get(id)!

/** SVG floor plan drawn from the same graph used by Dijkstra. */
export function StoreMapSvg({ routes = [], stops = [], picker, target }: Props) {
  const p = pt(picker)
  const t = target ? pt(target) : null
  const shelfXs = [60, ...AISLES.map((_, i) => AISLE_X(i) + 18)]
  return (
    <svg viewBox="0 0 980 600" className="h-auto w-full" role="img" aria-label="Store floor plan">
      <rect x="10" y="40" width="960" height="550" rx="16" fill="#f8fafc" stroke="#cbd5e1" />
      {/* shelves */}
      {shelfXs.map((x, i) =>
        SHELF_ROWS.map((row) => {
          const width = i === 0 ? 42 : i === shelfXs.length - 1 ? 42 : 64
          return <rect key={`${x}-${row.y}`} x={x} y={row.y} width={width} height={row.height} rx="6" fill="#e2e8f0" stroke="#cbd5e1" />
        }),
      )}
      {AISLES.map((a, i) => (
        <text key={a} x={AISLE_X(i)} y="30" textAnchor="middle" className="fill-slate-600 text-[13px] font-semibold">
          Aisle {a}
        </text>
      ))}
      {/* walking paths (graph edges) */}
      {edges.map((e) => {
        const a = pt(e.from)
        const b = pt(e.to)
        return <line key={`${e.from}-${e.to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#cbd5e1" strokeWidth="2" />
      })}
      {/* routes */}
      {routes.map((r, i) => (
        <polyline
          key={i}
          points={r.path.map((id) => `${pt(id).x + (r.offset ?? 0)},${pt(id).y + (r.offset ?? 0)}`).join(' ')}
          fill="none"
          stroke={r.color}
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={r.dashed ? '10 8' : undefined}
          opacity="0.85"
        />
      ))}
      {/* vertices */}
      {storeNodes
        .filter((n) => n.kind !== 'start' && n.kind !== 'staging')
        .map((n) => (
          <circle key={n.id} cx={n.x} cy={n.y} r={productNodes.has(n.id) ? 5 : 3} fill={productNodes.has(n.id) ? '#0f172a' : '#94a3b8'}>
            <title>{n.id}</title>
          </circle>
        ))}
      {stops.map((id, i) => (
        <g key={id}>
          <circle cx={pt(id).x + 14} cy={pt(id).y - 12} r="10" fill="#059669" />
          <text x={pt(id).x + 14} y={pt(id).y - 8} textAnchor="middle" className="fill-white text-[11px] font-bold">
            {i + 1}
          </text>
        </g>
      ))}
      {[START, STAGING].map((id) => (
        <g key={id}>
          <rect x={pt(id).x - 30} y={pt(id).y - 14} width="60" height="28" rx="8" fill={id === START ? '#0f172a' : '#059669'} />
          <text x={pt(id).x} y={pt(id).y + 4} textAnchor="middle" className="fill-white text-[11px] font-semibold">
            {id === START ? 'Start' : 'Staging'}
          </text>
        </g>
      ))}
      {t && <circle cx={t.x} cy={t.y} r="14" fill="none" stroke="#f59e0b" strokeWidth="3" className="animate-pulse" />}
      <g style={{ transform: `translate(${p.x}px, ${p.y}px)`, transition: 'transform 0.6s ease' }}>
        <circle r="14" fill="#0ea5e9" stroke="white" strokeWidth="3" />
        <PersonStanding x={-10} y={-10} width={20} height={20} color="white" strokeWidth={2.5} />
        <title>Picker</title>
      </g>
    </svg>
  )
}

export function MapLegend({ items }: { items: { color: string; label: string; dashed?: boolean; ring?: boolean; dot?: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-2">
          <svg width="22" height="12">
            {it.ring ? (
              <circle cx="11" cy="6" r="5" fill="none" stroke={it.color} strokeWidth="2" />
            ) : it.dot ? (
              <circle cx="11" cy="6" r="5" fill={it.color} />
            ) : (
              <line x1="0" y1="6" x2="22" y2="6" stroke={it.color} strokeWidth="4" strokeDasharray={it.dashed ? '5 3' : undefined} />
            )}
          </svg>
          {it.label}
        </span>
      ))}
    </div>
  )
}
