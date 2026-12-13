# SmartPick – Grocery Picking Optimization Simulator

SFWRTECH 4DS3 (Data Structures & Algorithms) final portfolio, McMaster University.

SmartPick simulates grocery order fulfillment: it prioritizes customer orders, plans walking
routes through a supermarket, guides a picker item by item, and lets skipped products be
revisited before they become exceptions.

> This is an independent educational simulation using fictional data. It is not affiliated
> with any retailer.

## Features

- **Dashboard** – live order/item metrics, planned distance saved, next priority order, progress, Start Picking and Reset Demo.
- **Store Map** – SVG floor plan (aisles A–H, Start, Staging) drawn from the same graph used by Dijkstra; original, optimized and compare views with distances and route sequence.
- **Orders** – order table, process the highest-priority order, and a live MinHeap tree.
- **Picking** – pick, skip or substitute in optimized route order, then FIFO recovery mode (recover, substitute or send to exception) and an order summary with actual walking distance.
- **Algorithms** – complexity cards, BFS connectivity, route comparison, merge-sort inventory and Map-based product search.

## Installation

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run preview    # serve the production build
```

## Tests

```bash
npx vitest run     # or: npm test
```

The tests cover the MinHeap (priority and ties), Dijkstra (known path, unreachable vertices), BFS connectivity, both route planners
(all locations, endpoints, valid edges), the FIFO recovery queue, insertion and merge sort, and the full picking/recovery lifecycle.

## Algorithm complexity

| Algorithm / structure | Used for | Time | Space |
|---|---|---|---|
| Binary MinHeap | Order priority, Dijkstra frontier | insert/extractMin O(log n), peek O(1) | O(n) |
| Adjacency-list graph | Store walking paths | add edge O(1) | O(V + E) |
| BFS | Store connectivity check | O(V + E) | O(V) |
| Dijkstra (lazy deletion) | Shortest walking path | O((V + E) log V) | O(V + E) – heap may hold duplicate entries |
| Baseline planner | Original route | O(n + k (V + E) log V) | O(V + E + kV + n) |
| Nearest-neighbour planner | Optimized pick route | O(n + k (V + E) log V + k²) = O(n + k (V + E) log V) | O(V + E + kV + n) |
| FIFO queue (array + head) | Skipped-item recovery | O(1) enqueue/dequeue | O(n) |
| Map | Product ID lookup | O(1) average | O(n) |
| Insertion sort | Ranking substitutes | O(n²) worst, O(n) best | O(n) |
| Merge sort | Inventory sorting | O(n log n) | O(n) |

n = products in the order, k = distinct pick locations (k ≤ V). Each planner runs Dijkstra once per stop to join consecutive
stops into a full path. The nearest-neighbour planner also runs Dijkstra from each position and scans the remaining
locations (O(k²) in total). The stored full path can hold up to O(kV) vertices.

## Route strategies

- **Baseline (original route)** – products at the same node are grouped into one stop. Stops follow the order in which
  each location first appears in the order's product list.
- **Optimized** – nearest-neighbour heuristic: from the current position, walk to the closest remaining stop
  (by Dijkstra distance). Both routes start at Start and end at Staging.

## Limitations

- The optimized route uses a greedy nearest-neighbour **heuristic**. It is not guaranteed to be optimal, and for some orders
  (e.g. O-1004 in the demo data) it is longer than the original order. The app reports this as it is.
- Product availability is fixed mock data. It does not change during the simulation.
- Simulated time is a simple model (walking at 50 m/min plus a fixed time per pick). It is independent of real time.
- One picker, one active order at a time, quantity 1 per line item.
- No backend or persistence. Reloading the page resets the demo.

## Project structure

```
src/
  algorithms/   MinHeap, Graph + BFS, Dijkstra, route planner, recovery queue, sorting, product lookup
  data/         Fictional store graph, 32 products, 6 orders
  state/        Precomputed route plans and the simulation reducer
  components/   UI primitives and the SVG store map
  pages/        Dashboard, Store Map, Orders, Picking, Algorithms
```
