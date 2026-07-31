import type { Product } from '../types';
import { formatCurrency, calculateStockValue } from './stock';

export function generateProductCSV(products: Product[]): string {
  const headers = ['Name', 'SKU', 'Barcode', 'Category', 'Stock', 'Cost Price', 'Sell Price', 'Stock Value', 'Reorder Point'];
  const rows = products.map((p) => [
    p.name,
    p.sku,
    p.barcode,
    p.category,
    String(p.totalStock),
    formatCurrency(p.costPrice),
    formatCurrency(p.sellPrice),
    formatCurrency(calculateStockValue(p)),
    String(p.reorderPoint),
  ]);
  return [headers, ...rows].map((row) => row.map((c) => `"${c}"`).join(',')).join('\n');
}
