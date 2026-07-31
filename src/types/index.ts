export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  category: string;
  unit: string;
  imageUrl: string | null;
  costPrice: number;
  sellPrice: number;
  reorderPoint: number;
  supplier: string;
  stockByWarehouse: Record<string, number>;
  totalStock: number;
  createdAt: string;
  updatedAt: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
}

export type MovementType = 'receive' | 'dispatch' | 'transfer' | 'adjust';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: MovementType;
  quantity: number;
  warehouseId: string;
  warehouseName: string;
  destinationWarehouseId: string | null;
  reference: string;
  notes: string;
  userId: string;
  timestamp: string;
}

export interface StockTakeItem {
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  expectedQty: number;
  actualQty: number | null;
  variance: number;
  scanned: boolean;
}

export interface StockTake {
  id: string;
  warehouseId: string;
  warehouseName: string;
  status: 'in-progress' | 'completed';
  items: StockTakeItem[];
  startedAt: string;
  completedAt: string | null;
}

export interface DashboardData {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  recentMovements: StockMovement[];
  stockValueByCategory: Record<string, number>;
  movementsOverTime: { date: string; count: number }[];
  topProducts: { name: string; stock: number }[];
}

export interface LowStockAlert {
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  reorderPoint: number;
  deficit: number;
}

export type SyncStatus = 'synced' | 'pending' | 'syncing' | 'error';

export interface PendingChange {
  id: string;
  type: 'create' | 'update' | 'delete' | 'movement';
  entity: 'product' | 'stock_movement' | 'stock_take';
  payload: unknown;
  createdAt: string;
  retries: number;
}

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface ProductFilters {
  search: string;
  category: string | null;
  stockStatus: StockStatus | null;
  sortBy: 'name' | 'stock' | 'updatedAt';
  sortOrder: 'asc' | 'desc';
}
