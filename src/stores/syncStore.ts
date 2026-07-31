import { create } from 'zustand';
import type { SyncStatus } from '../types';

interface SyncState {
  status: SyncStatus;
  pendingCount: number;
  lastSynced: string | null;
  setStatus: (status: SyncStatus) => void;
  setPendingCount: (count: number) => void;
  setLastSynced: (date: string) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  status: 'synced',
  pendingCount: 0,
  lastSynced: null,

  setStatus: (status) => set({ status }),
  setPendingCount: (pendingCount) => set({ pendingCount }),
  setLastSynced: (lastSynced) => set({ lastSynced }),
}));
