import type { Warehouse } from '../types';

export const DEFAULT_WAREHOUSES: Warehouse[] = [
  { id: 'wh-main', name: 'Main Warehouse', address: '100 Industrial Blvd' },
  { id: 'wh-east', name: 'East Branch', address: '200 Commerce Ave' },
  { id: 'wh-west', name: 'West Branch', address: '300 Market St' },
];

export const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Food & Beverage',
  'Hardware',
  'Office Supplies',
  'Raw Materials',
  'Packaging',
  'Other',
];

export const STOCK_COLORS = {
  inStock: '#4CAF50',
  lowStock: '#FF9800',
  outOfStock: '#F44336',
};

export const SYNC_INTERVAL_MS = 30000;
export const PAGE_SIZE = 20;
