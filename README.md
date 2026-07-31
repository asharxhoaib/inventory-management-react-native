# Inventory Management - React Native

A production-ready mobile inventory management system with barcode scanning, offline-first architecture, multi-warehouse support, and real-time analytics.

## Features

- **Product Catalog** — FlashList with image, SKU, stock (color-coded), price. Search by name/SKU/barcode. Filter by category & stock status. Sort by name/stock/updated. Infinite scroll, pull-to-refresh, shimmer loading.
- **Barcode Scanner** — VisionCamera code scanner (EAN-13, UPC-A, Code-128, QR, etc). Auto-lookup: local first, then API. Quick actions: View, Receive Stock, Dispatch. Not found → create with barcode pre-filled.
- **Product Detail** — Tabs: Overview (all fields), Stock Levels (per warehouse), Movement History. Actions: Receive, Dispatch, Transfer.
- **Stock Movements** — Receive, Dispatch, Transfer (source → destination warehouse), Adjust (absolute count). Each creates a tracked record with type, quantity, warehouse, reference, timestamp.
- **Stock Take** — Start for a warehouse: system generates expected quantities. Walk through items, enter actual counts. Live variance display. Complete → auto-generates adjustment records.
- **Dashboard** — Cards: total products, stock value, low stock count, recent movements. Charts: stock value by category (pie), movements over time (line), top products (bar).
- **Low Stock Alerts** — Products below reorder point. Notifee notifications. One-tap reorder action.
- **Offline-First** — MMKV cache on startup. Background sync queue. Offline CRUD queued and pushed on reconnect. Server-wins conflict resolution with notification. Sync status indicator.
- **Multi-Location** — Warehouse picker in header. Stock views filtered per warehouse. Transfer between warehouses.
- **Export** — CSV with product, SKU, barcode, category, stock, value, reorder point. Share via react-native-share.

## Architecture

```
src/
├── config/           # API client, constants (warehouses, categories)
├── services/         # API, MMKV storage, sync service, notifications
├── stores/           # Zustand (products, stock, scanner, dashboard, sync)
├── hooks/            # React Query (useProducts, useStockMovements, useDashboard, useStockTake)
├── utils/            # Stock calculations, CSV export, filtering
├── components/       # SyncIndicator, StatsCard, ShimmerPlaceholder, WarehousePicker
├── features/
│   ├── catalog/      # Product list with FlashList
│   ├── scanner/      # VisionCamera barcode scanner
│   ├── product-detail/ # Detail view + create product
│   ├── stock-movements/ # Receive/dispatch/transfer/adjust
│   ├── stock-take/   # Physical inventory counting
│   ├── dashboard/    # Charts & analytics
│   ├── alerts/       # Low stock alerts
│   └── export/       # CSV export & share
├── navigation/       # React Navigation (tabs + stack)
└── types/            # TypeScript interfaces
```

## Offline-First Flow

1. App loads cached data from MMKV on startup
2. React Query fetches fresh data when online
3. All writes check connectivity — offline writes are queued as `PendingChange` records in MMKV
4. `SyncService` runs on interval + network-change listener, pushing pending changes and pulling updates
5. Failed syncs retry up to 3 times; conflicts resolve server-wins with a Notifee notification

## Tech Stack

React Native 0.76+ · TypeScript (strict) · Zustand · React Query · Axios · MMKV · FlashList · VisionCamera 4.x · react-native-chart-kit · Notifee · react-native-share · FastImage · Reanimated 3

## Getting Started

```bash
npm install
cd ios && pod install && cd ..
npx react-native run-ios
npx react-native run-android
```
