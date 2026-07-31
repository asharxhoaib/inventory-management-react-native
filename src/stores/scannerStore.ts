import { create } from 'zustand';
import type { Product } from '../types';

interface ScannerState {
  isScanning: boolean;
  scannedBarcode: string | null;
  scannedProduct: Product | null;
  setScanning: (scanning: boolean) => void;
  setScannedBarcode: (barcode: string | null) => void;
  setScannedProduct: (product: Product | null) => void;
  reset: () => void;
}

export const useScannerStore = create<ScannerState>((set) => ({
  isScanning: false,
  scannedBarcode: null,
  scannedProduct: null,

  setScanning: (isScanning) => set({ isScanning }),
  setScannedBarcode: (scannedBarcode) => set({ scannedBarcode }),
  setScannedProduct: (scannedProduct) => set({ scannedProduct }),
  reset: () => set({ isScanning: false, scannedBarcode: null, scannedProduct: null }),
}));
