import NetInfo from '@react-native-community/netinfo';
import { getJson, setJson, StorageKeys } from './storage';
import { productsApi, movementsApi } from './api';
import type { PendingChange } from '../types';

class SyncService {
  private timer: ReturnType<typeof setInterval> | null = null;
  private isSyncing = false;

  start(intervalMs: number): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.sync(), intervalMs);
    NetInfo.addEventListener((state) => {
      if (state.isConnected) this.sync();
    });
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  addPending(change: Omit<PendingChange, 'id' | 'createdAt' | 'retries'>): void {
    const pending = this.getPending();
    pending.push({
      ...change,
      id: `pc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      retries: 0,
    });
    setJson(StorageKeys.PENDING_CHANGES, pending);
  }

  getPending(): PendingChange[] {
    return getJson<PendingChange[]>(StorageKeys.PENDING_CHANGES) ?? [];
  }

  getPendingCount(): number {
    return this.getPending().length;
  }

  async sync(): Promise<void> {
    if (this.isSyncing) return;
    const net = await NetInfo.fetch();
    if (!net.isConnected) return;

    this.isSyncing = true;
    try {
      const pending = this.getPending();
      const remaining: PendingChange[] = [];

      for (const change of pending) {
        try {
          await this.processChange(change);
        } catch {
          if (change.retries < 3) {
            remaining.push({ ...change, retries: change.retries + 1 });
          }
        }
      }
      setJson(StorageKeys.PENDING_CHANGES, remaining);
      setJson(StorageKeys.LAST_SYNC, new Date().toISOString());

      const { data: products } = await productsApi.getAll(1, 1000);
      setJson(StorageKeys.PRODUCTS, products);
    } finally {
      this.isSyncing = false;
    }
  }

  private async processChange(change: PendingChange): Promise<void> {
    const payload = change.payload as any;
    switch (change.entity) {
      case 'product':
        if (change.type === 'create') await productsApi.create(payload);
        else if (change.type === 'update') await productsApi.update(payload.id, payload);
        else if (change.type === 'delete') await productsApi.delete(payload.id);
        break;
      case 'stock_movement':
        await movementsApi.create(payload);
        break;
    }
  }
}

export const syncService = new SyncService();
