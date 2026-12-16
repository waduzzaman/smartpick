export interface Product {
  id: string
  name: string
  category: string
  node: string // graph vertex where the product is shelved
  aisle: string
  price: number
  size: string // display label
  sizeValue: number // in base unit (g or mL) for similarity
  unit: 'g' | 'mL'
  available: boolean
}

export interface Order {
  id: string
  customer: string
  deadline: number // simulated minutes after midnight
  arrival: number // original arrival sequence (tie-breaker)
  items: string[] // product IDs in original order
}

export type OrderStatus = 'pending' | 'active' | 'completed'

export interface StoreNode {
  id: string
  x: number
  y: number
  kind: 'aisle' | 'corridor' | 'start' | 'staging'
}
