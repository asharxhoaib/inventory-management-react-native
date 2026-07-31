import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { movementsApi } from '../services/api';
import { syncService } from '../services/sync';
import { useStockStore } from '../stores/stockStore';
import { useProductsStore } from '../stores/productsStore';
import type { StockMovement, MovementType } from '../types';
import NetInfo from '@react-native-community/netinfo';

export function useRecentMovements(limit: number = 20) {
  const setMovements = useStockStore((s) => s.setMovements);
  return useQuery({
    queryKey: ['movements', 'recent', limit],
    queryFn: async () => {
      const data = await movementsApi.getRecent(limit);
      setMovements(data);
      return data;
    },
  });
}

export function useProductMovements(productId: string) {
  return useQuery({
    queryKey: ['movements', 'product', productId],
    queryFn: () => movementsApi.getByProduct(productId),
    enabled: !!productId,
  });
}

export function useCreateMovement() {
  const queryClient = useQueryClient();
  const addMovement = useStockStore((s) => s.addMovement);
  const updateProduct = useProductsStore((s) => s.updateProduct);
  const products = useProductsStore((s) => s.products);

  return useMutation({
    mutationFn: async (data: {
      productId: string;
      type: MovementType;
      quantity: number;
      warehouseId: string;
      destinationWarehouseId?: string;
      reference: string;
      notes: string;
    }) => {
      const payload = {
        ...data,
        destinationWarehouseId: data.destinationWarehouseId ?? null,
        userId: 'current-user',
      };

      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        syncService.addPending({ type: 'movement', entity: 'stock_movement', payload });
        const product = products.find((p) => p.id === data.productId);
        return {
          ...payload,
          id: `local_${Date.now()}`,
          productName: product?.name ?? '',
          warehouseName: '',
          timestamp: new Date().toISOString(),
        } as StockMovement;
      }
      return movementsApi.create(payload);
    },
    onSuccess: (movement) => {
      addMovement(movement);
      const product = products.find((p) => p.id === movement.productId);
      if (product) {
        const updated = { ...product, stockByWarehouse: { ...product.stockByWarehouse } };
        const wh = movement.warehouseId;
        const current = updated.stockByWarehouse[wh] ?? 0;

        if (movement.type === 'receive') updated.stockByWarehouse[wh] = current + movement.quantity;
        else if (movement.type === 'dispatch') updated.stockByWarehouse[wh] = Math.max(0, current - movement.quantity);
        else if (movement.type === 'adjust') updated.stockByWarehouse[wh] = movement.quantity;
        else if (movement.type === 'transfer' && movement.destinationWarehouseId) {
          updated.stockByWarehouse[wh] = Math.max(0, current - movement.quantity);
          const destCurrent = updated.stockByWarehouse[movement.destinationWarehouseId] ?? 0;
          updated.stockByWarehouse[movement.destinationWarehouseId] = destCurrent + movement.quantity;
        }

        updated.totalStock = Object.values(updated.stockByWarehouse).reduce((s, v) => s + v, 0);
        updated.updatedAt = new Date().toISOString();
        updateProduct(updated);
      }
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
