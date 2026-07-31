import { apiClient } from '../config/api';
import type { Product, StockMovement, DashboardData, StockTake, LowStockAlert } from '../types';

export const productsApi = {
  getAll: (page: number, limit: number) =>
    apiClient.get<{ data: Product[]; total: number }>('/products', { params: { page, limit } }).then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<Product>(`/products/${id}`).then((r) => r.data),

  getByBarcode: (barcode: string) =>
    apiClient.get<Product | null>(`/products/barcode/${barcode}`).then((r) => r.data),

  create: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'totalStock'>) =>
    apiClient.post<Product>('/products', product).then((r) => r.data),

  update: (id: string, data: Partial<Product>) =>
    apiClient.patch<Product>(`/products/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/products/${id}`).then((r) => r.data),
};

export const movementsApi = {
  create: (movement: Omit<StockMovement, 'id' | 'timestamp' | 'productName' | 'warehouseName'>) =>
    apiClient.post<StockMovement>('/stock-movements', movement).then((r) => r.data),

  getByProduct: (productId: string) =>
    apiClient.get<StockMovement[]>(`/stock-movements/product/${productId}`).then((r) => r.data),

  getRecent: (limit: number) =>
    apiClient.get<StockMovement[]>('/stock-movements/recent', { params: { limit } }).then((r) => r.data),
};

export const dashboardApi = {
  get: () =>
    apiClient.get<DashboardData>('/dashboard').then((r) => r.data),
};

export const stockTakeApi = {
  start: (warehouseId: string) =>
    apiClient.post<StockTake>('/stock-takes', { warehouseId }).then((r) => r.data),

  update: (id: string, items: StockTake['items']) =>
    apiClient.patch<StockTake>(`/stock-takes/${id}`, { items }).then((r) => r.data),

  complete: (id: string) =>
    apiClient.post<StockTake>(`/stock-takes/${id}/complete`).then((r) => r.data),
};

export const alertsApi = {
  getLowStock: () =>
    apiClient.get<LowStockAlert[]>('/alerts/low-stock').then((r) => r.data),
};
