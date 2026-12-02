import type { Product, StockLevel } from '../types/clinic';

export function stockLevel(qty: number): StockLevel {
  if (qty <= 0) return 'out';
  if (qty <= 5) return 'low';
  return 'in';
}

export function totalStock(product: Product): number {
  return Object.values(product.stock).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
}

export function overallStockLevel(product: Product): StockLevel {
  const values = Object.values(product.stock).map((value) => Number(value) || 0);
  if (values.length === 0 || values.every((value) => value <= 0)) return 'out';
  if (values.some((value) => value > 5)) return 'in';
  return 'low';
}
