import type { Product, StockStatus } from '../types';
import { STOCK_COLORS } from '../config/constants';

export function getStockStatus(product: Product): StockStatus {
  if (product.totalStock <= 0) return 'out-of-stock';
  if (product.totalStock <= product.reorderPoint) return 'low-stock';
  return 'in-stock';
}

export function getStockColor(product: Product): string {
  const status = getStockStatus(product);
  if (status === 'out-of-stock') return STOCK_COLORS.outOfStock;
  if (status === 'low-stock') return STOCK_COLORS.lowStock;
  return STOCK_COLORS.inStock;
}

export function calculateStockValue(product: Product): number {
  return product.totalStock * product.costPrice;
}

export function calculateTotalStockValue(products: Product[]): number {
  return products.reduce((sum, p) => sum + calculateStockValue(p), 0);
}

export function getVariance(expected: number, actual: number): number {
  return actual - expected;
}

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
