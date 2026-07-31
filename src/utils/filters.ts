import type { Product, ProductFilters } from '../types';
import { getStockStatus } from './stock';

export function applyFilters(products: Product[], filters: ProductFilters): Product[] {
  let result = [...products];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q),
    );
  }

  if (filters.category) {
    result = result.filter((p) => p.category === filters.category);
  }

  if (filters.stockStatus) {
    result = result.filter((p) => getStockStatus(p) === filters.stockStatus);
  }

  result.sort((a, b) => {
    let cmp = 0;
    if (filters.sortBy === 'name') cmp = a.name.localeCompare(b.name);
    else if (filters.sortBy === 'stock') cmp = a.totalStock - b.totalStock;
    else cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    return filters.sortOrder === 'desc' ? -cmp : cmp;
  });

  return result;
}
