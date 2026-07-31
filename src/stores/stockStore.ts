import { create } from 'zustand';
import type { StockMovement, StockTake } from '../types';

interface StockState {
  movements: StockMovement[];
  currentStockTake: StockTake | null;
  setMovements: (movements: StockMovement[]) => void;
  addMovement: (movement: StockMovement) => void;
  setStockTake: (stockTake: StockTake | null) => void;
  updateStockTakeItem: (productId: string, actualQty: number) => void;
}

export const useStockStore = create<StockState>((set) => ({
  movements: [],
  currentStockTake: null,

  setMovements: (movements) => set({ movements }),
  addMovement: (movement) => set((s) => ({ movements: [movement, ...s.movements] })),
  setStockTake: (currentStockTake) => set({ currentStockTake }),
  updateStockTakeItem: (productId, actualQty) =>
    set((s) => {
      if (!s.currentStockTake) return s;
      return {
        currentStockTake: {
          ...s.currentStockTake,
          items: s.currentStockTake.items.map((item) =>
            item.productId === productId
              ? { ...item, actualQty, variance: actualQty - item.expectedQty, scanned: true }
              : item,
          ),
        },
      };
    }),
}));
