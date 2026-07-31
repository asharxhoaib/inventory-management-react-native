import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { useProducts } from '../../hooks/useProducts';
import { useProductsStore } from '../../stores/productsStore';
import { applyFilters } from '../../utils/filters';
import { getStockColor, formatCurrency } from '../../utils/stock';
import { SyncIndicator } from '../../components/SyncIndicator';
import { WarehousePicker } from '../../components/WarehousePicker';
import { ProductShimmer } from '../../components/ShimmerPlaceholder';
import { CATEGORIES } from '../../config/constants';
import type { Product, StockStatus } from '../../types';

export const CatalogScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isLoading } = useProducts();
  const { products, filters, setFilters } = useProductsStore();

  const filtered = useMemo(() => applyFilters(products, filters), [products, filters]);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <TouchableOpacity
        style={styles.card}
        onPress={() => nav.navigate('ProductDetail', { productId: item.id })}
      >
        {item.imageUrl ? (
          <FastImage source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.placeholderText}>{item.name.charAt(0)}</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.sku}>SKU: {item.sku}</Text>
          <View style={styles.bottomRow}>
            <Text style={[styles.stock, { color: getStockColor(item) }]}>
              {item.totalStock} units
            </Text>
            <Text style={styles.price}>{formatCurrency(item.sellPrice)}</Text>
          </View>
          <Text style={styles.category}>{item.category}</Text>
        </View>
      </TouchableOpacity>
    ),
    [nav],
  );

  const [showFilters, setShowFilters] = React.useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <SyncIndicator />
      <WarehousePicker />

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search name, SKU, or barcode..."
          value={filters.search}
          onChangeText={(search) => setFilters({ search })}
        />
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(!showFilters)}>
          <Text style={styles.filterIcon}>⚙</Text>
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <Text style={styles.filterLabel}>Category</Text>
          <View style={styles.chipsRow}>
            <TouchableOpacity
              style={[styles.chip, !filters.category && styles.activeChip]}
              onPress={() => setFilters({ category: null })}
            >
              <Text style={[styles.chipText, !filters.category && styles.activeChipText]}>All</Text>
            </TouchableOpacity>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, filters.category === c && styles.activeChip]}
                onPress={() => setFilters({ category: filters.category === c ? null : c })}
              >
                <Text style={[styles.chipText, filters.category === c && styles.activeChipText]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.filterLabel}>Stock Status</Text>
          <View style={styles.chipsRow}>
            {([null, 'in-stock', 'low-stock', 'out-of-stock'] as (StockStatus | null)[]).map((s) => (
              <TouchableOpacity
                key={s ?? 'all'}
                style={[styles.chip, filters.stockStatus === s && styles.activeChip]}
                onPress={() => setFilters({ stockStatus: s })}
              >
                <Text style={[styles.chipText, filters.stockStatus === s && styles.activeChipText]}>
                  {s ? s.replace('-', ' ') : 'All'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.filterLabel}>Sort By</Text>
          <View style={styles.chipsRow}>
            {(['name', 'stock', 'updatedAt'] as const).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, filters.sortBy === s && styles.activeChip]}
                onPress={() => setFilters({
                  sortBy: s,
                  sortOrder: filters.sortBy === s && filters.sortOrder === 'asc' ? 'desc' : 'asc',
                })}
              >
                <Text style={[styles.chipText, filters.sortBy === s && styles.activeChipText]}>
                  {s === 'updatedAt' ? 'Updated' : s.charAt(0).toUpperCase() + s.slice(1)}
                  {filters.sortBy === s ? (filters.sortOrder === 'asc' ? ' ↑' : ' ↓') : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {isLoading ? (
        <View>
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductShimmer key={i} />
          ))}
        </View>
      ) : (
        <FlashList
          data={filtered}
          renderItem={renderItem}
          estimatedItemSize={90}
          keyExtractor={(item) => item.id}
          onEndReached={() => { if (hasNextPage) fetchNextPage(); }}
          onEndReachedThreshold={0.5}
          refreshControl={<RefreshControl refreshing={false} onRefresh={() => refetch()} />}
          ListFooterComponent={isFetchingNextPage ? <ProductShimmer /> : null}
          ListEmptyComponent={
            <Text style={styles.empty}>No products found</Text>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => nav.navigate('Scanner')}
      >
        <Text style={styles.fabText}>📷</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  searchRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginBottom: 8 },
  searchInput: { flex: 1, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, borderWidth: 1, borderColor: '#E0E0E0' },
  filterBtn: { width: 44, height: 44, backgroundColor: '#fff', borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0' },
  filterIcon: { fontSize: 20 },
  filtersPanel: { backgroundColor: '#fff', marginHorizontal: 12, borderRadius: 12, padding: 12, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3 },
  filterLabel: { fontSize: 13, fontWeight: '600', color: '#333', marginTop: 8, marginBottom: 6 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#F0F0F0' },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 12, color: '#666' },
  activeChipText: { color: '#fff' },
  card: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 8, borderRadius: 12, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  image: { width: 60, height: 60, borderRadius: 8 },
  placeholder: { backgroundColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 24, fontWeight: '700', color: '#999' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '600', color: '#333' },
  sku: { fontSize: 12, color: '#999', marginTop: 2 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  stock: { fontSize: 14, fontWeight: '600' },
  price: { fontSize: 14, fontWeight: '600', color: '#333' },
  category: { fontSize: 11, color: '#aaa', marginTop: 2 },
  empty: { fontSize: 16, color: '#999', textAlign: 'center', marginTop: 60 },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 60, height: 60, borderRadius: 30, backgroundColor: '#2196F3', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8 },
  fabText: { fontSize: 28 },
});
