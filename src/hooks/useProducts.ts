import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '../services/api';
import { syncService } from '../services/sync';
import { useProductsStore } from '../stores/productsStore';
import { getJson, setJson, StorageKeys } from '../services/storage';
import { PAGE_SIZE } from '../config/constants';
import type { Product } from '../types';
import NetInfo from '@react-native-community/netinfo';

export function useProducts() {
  const setProducts = useProductsStore((s) => s.setProducts);

  return useInfiniteQuery({
    queryKey: ['products'],
    queryFn: async ({ pageParam = 1 }) => {
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        const cached = getJson<Product[]>(StorageKeys.PRODUCTS) ?? [];
        setProducts(cached);
        return { data: cached, total: cached.length };
      }
      const result = await productsApi.getAll(pageParam, PAGE_SIZE);
      if (pageParam === 1) {
        setProducts(result.data);
        setJson(StorageKeys.PRODUCTS, result.data);
      } else {
        useProductsStore.getState().setProducts([
          ...useProductsStore.getState().products,
          ...result.data,
        ]);
      }
      return result;
    },
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.length, 0);
      return loaded < lastPage.total ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });
}

export function useProductByBarcode() {
  const products = useProductsStore((s) => s.products);

  return async (barcode: string): Promise<Product | null> => {
    const local = products.find((p) => p.barcode === barcode);
    if (local) return local;
    try {
      return await productsApi.getByBarcode(barcode);
    } catch {
      return null;
    }
  };
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  const addProduct = useProductsStore((s) => s.addProduct);

  return useMutation({
    mutationFn: async (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'totalStock'>) => {
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        const offline: Product = {
          ...data,
          id: `local_${Date.now()}`,
          totalStock: Object.values(data.stockByWarehouse).reduce((s, v) => s + v, 0),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        syncService.addPending({ type: 'create', entity: 'product', payload: data });
        return offline;
      }
      return productsApi.create(data);
    },
    onSuccess: (product) => {
      addProduct(product);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  const updateProduct = useProductsStore((s) => s.updateProduct);

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Product> }) => {
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        syncService.addPending({ type: 'update', entity: 'product', payload: { id, ...data } });
        const existing = useProductsStore.getState().products.find((p) => p.id === id);
        return { ...existing!, ...data, updatedAt: new Date().toISOString() };
      }
      return productsApi.update(id, data);
    },
    onSuccess: (product) => {
      updateProduct(product);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const removeProduct = useProductsStore((s) => s.removeProduct);

  return useMutation({
    mutationFn: async (id: string) => {
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        syncService.addPending({ type: 'delete', entity: 'product', payload: { id } });
        return;
      }
      await productsApi.delete(id);
    },
    onSuccess: (_, id) => {
      removeProduct(id);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
