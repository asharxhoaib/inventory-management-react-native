import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({ id: 'inventory-app' });

export const StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  PRODUCTS: 'products',
  MOVEMENTS: 'movements',
  DASHBOARD: 'dashboard',
  PENDING_CHANGES: 'pending_changes',
  LAST_SYNC: 'last_sync',
  SELECTED_WAREHOUSE: 'selected_warehouse',
  STOCK_TAKES: 'stock_takes',
} as const;

export function getJson<T>(key: string): T | null {
  const raw = storage.getString(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function setJson(key: string, value: unknown): void {
  storage.set(key, JSON.stringify(value));
}
