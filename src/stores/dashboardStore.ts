import { create } from 'zustand';
import type { DashboardData, LowStockAlert } from '../types';

interface DashboardState {
  data: DashboardData | null;
  alerts: LowStockAlert[];
  selectedWarehouse: string | null;
  setData: (data: DashboardData) => void;
  setAlerts: (alerts: LowStockAlert[]) => void;
  setSelectedWarehouse: (id: string | null) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  data: null,
  alerts: [],
  selectedWarehouse: null,

  setData: (data) => set({ data }),
  setAlerts: (alerts) => set({ alerts }),
  setSelectedWarehouse: (selectedWarehouse) => set({ selectedWarehouse }),
}));
