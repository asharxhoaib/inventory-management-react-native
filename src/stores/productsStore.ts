import { create } from 'zustand';
import type { Product, ProductFilters } from '../types';

interface ProductsState {
  products: Product[];
  filters: ProductFilters;
  selectedProduct: Product | null;
  isLoading: boolean;
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  setFilters: (filters: Partial<ProductFilters>) => void;
  setSelectedProduct: (product: Product | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useProductsStore = create<ProductsState>((set) => ({
  products: [],
  filters: { search: '', category: null, stockStatus: null, sortBy: 'name', sortOrder: 'asc' },
  selectedProduct: null,
  isLoading: false,

  setProducts: (products) => set({ products }),
  addProduct: (product) => set((s) => ({ products: [product, ...s.products] })),
  updateProduct: (product) =>
    set((s) => ({ products: s.products.map((p) => (p.id === product.id ? product : p)) })),
  removeProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),
  setLoading: (isLoading) => set({ isLoading }),
}));
