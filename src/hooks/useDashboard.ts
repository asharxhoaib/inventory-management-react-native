import { useQuery } from '@tanstack/react-query';
import { dashboardApi, alertsApi } from '../services/api';
import { useDashboardStore } from '../stores/dashboardStore';
import { setJson, StorageKeys } from '../services/storage';

export function useDashboard() {
  const setData = useDashboardStore((s) => s.setData);
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const data = await dashboardApi.get();
      setData(data);
      setJson(StorageKeys.DASHBOARD, data);
      return data;
    },
    refetchInterval: 60000,
  });
}

export function useLowStockAlerts() {
  const setAlerts = useDashboardStore((s) => s.setAlerts);
  return useQuery({
    queryKey: ['alerts', 'low-stock'],
    queryFn: async () => {
      const data = await alertsApi.getLowStock();
      setAlerts(data);
      return data;
    },
  });
}
