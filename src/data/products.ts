import type { Product } from '../types'

type Row = [string, string, string, string, number, string, number, 'g' | 'mL', boolean]

// Fictional products: id, name, category, node, price, size, sizeValue, unit, available
const rows: Row[] = [
  ['P01', 'Gala Apples', 'Produce', 'A2', 4.99, '1.4 kg bag', 1400, 'g', false],
  ['P02', 'Bananas', 'Produce', 'A4', 1.79, '1 kg', 1000, 'g', true],
  ['P03', 'Honeycrisp Apples', 'Produce', 'A3', 6.49, '1.4 kg bag', 1400, 'g', true],
  ['P04', 'Baby Spinach', 'Produce', 'A1', 3.99, '312 g', 312, 'g', true],
  ['P05', '2% Milk', 'Dairy', 'B2', 6.29, '4 L', 4000, 'mL', false],
  ['P06', '1% Milk', 'Dairy', 'B4', 6.19, '4 L', 4000, 'mL', true],
  ['P07', 'Plain Greek Yogurt', 'Dairy', 'B3', 5.49, '750 g', 750, 'g', true],
  ['P08', 'Old Cheddar Cheese', 'Dairy', 'B1', 7.99, '400 g', 400, 'g', true],
  ['P09', 'Whole Wheat Bread', 'Bakery', 'C2', 3.49, '675 g', 675, 'g', true],
  ['P10', 'White Sandwich Bread', 'Bakery', 'C4', 3.29, '675 g', 675, 'g', true],
  ['P11', 'Multigrain Bagels', 'Bakery', 'C3', 4.29, '510 g', 510, 'g', true],
  ['P12', 'Butter Croissants', 'Bakery', 'C1', 4.99, '300 g', 300, 'g', true],
  ['P13', 'Chicken Breasts', 'Meat & Seafood', 'D2', 12.99, '1 kg', 1000, 'g', false],
  ['P14', 'Chicken Thighs', 'Meat & Seafood', 'D4', 9.99, '1 kg', 1000, 'g', true],
  ['P15', 'Lean Ground Beef', 'Meat & Seafood', 'D3', 6.99, '454 g', 454, 'g', true],
  ['P16', 'Atlantic Salmon Fillet', 'Meat & Seafood', 'D1', 11.49, '400 g', 400, 'g', true],
  ['P17', 'Spaghetti', 'Pantry', 'E2', 2.49, '900 g', 900, 'g', true],
  ['P18', 'Penne Rigate', 'Pantry', 'E4', 2.39, '900 g', 900, 'g', true],
  ['P19', 'Basmati Rice', 'Pantry', 'E3', 7.99, '2 kg', 2000, 'g', true],
  ['P20', 'Tomato Basil Sauce', 'Pantry', 'E1', 3.29, '650 mL', 650, 'mL', true],
  ['P21', 'Orange Juice', 'Beverages', 'F2', 4.99, '1.75 L', 1750, 'mL', false],
  ['P22', 'Apple Juice', 'Beverages', 'F4', 3.99, '1.89 L', 1890, 'mL', true],
  ['P23', 'Sparkling Water 12-pack', 'Beverages', 'F3', 5.99, '4.26 L', 4260, 'mL', true],
  ['P24', 'Medium Roast Coffee', 'Beverages', 'F1', 13.99, '920 g', 920, 'g', true],
  ['P25', 'Frozen Mixed Vegetables', 'Frozen', 'G2', 3.49, '750 g', 750, 'g', true],
  ['P26', 'Frozen Green Peas', 'Frozen', 'G4', 2.99, '750 g', 750, 'g', true],
  ['P27', 'Cheese Pizza', 'Frozen', 'G3', 6.99, '800 g', 800, 'g', true],
  ['P28', 'Vanilla Ice Cream', 'Frozen', 'G1', 5.49, '1.5 L', 1500, 'mL', true],
  ['P29', 'Sea Salt Potato Chips', 'Snacks', 'H2', 3.99, '200 g', 200, 'g', false],
  ['P30', 'BBQ Potato Chips', 'Snacks', 'H4', 3.99, '200 g', 200, 'g', true],
  ['P31', 'Salted Mixed Nuts', 'Snacks', 'H3', 8.99, '450 g', 450, 'g', true],
  ['P32', 'Chewy Granola Bars', 'Snacks', 'H1', 3.79, '192 g', 192, 'g', true],
]

export const products: Product[] = rows.map(([id, name, category, node, price, size, sizeValue, unit, available]) => ({
  id,
  name,
  category,
  node,
  aisle: node[0],
  price,
  size,
  sizeValue,
  unit,
  available,
}))
