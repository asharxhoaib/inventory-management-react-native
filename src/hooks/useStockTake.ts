import { useMutation, useQueryClient } from '@tanstack/react-query';
import { stockTakeApi } from '../services/api';
import { useStockStore } from '../stores/stockStore';

export function useStartStockTake() {
  const setStockTake = useStockStore((s) => s.setStockTake);
  return useMutation({
    mutationFn: (warehouseId: string) => stockTakeApi.start(warehouseId),
    onSuccess: (data) => setStockTake(data),
  });
}

export function useCompleteStockTake() {
  const queryClient = useQueryClient();
  const setStockTake = useStockStore((s) => s.setStockTake);
  const stockTake = useStockStore((s) => s.currentStockTake);

  return useMutation({
    mutationFn: async () => {
      if (!stockTake) throw new Error('No active stock take');
      await stockTakeApi.update(stockTake.id, stockTake.items);
      return stockTakeApi.complete(stockTake.id);
    },
    onSuccess: (data) => {
      setStockTake(data);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
