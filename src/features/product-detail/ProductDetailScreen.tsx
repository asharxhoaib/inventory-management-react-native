import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { useProductsStore } from '../../stores/productsStore';
import { useProductMovements } from '../../hooks/useStockMovements';
import { getStockColor, formatCurrency, getStockStatus } from '../../utils/stock';
import { DEFAULT_WAREHOUSES } from '../../config/constants';
import type { StockMovement } from '../../types';
import { format } from 'date-fns';

type Tab = 'overview' | 'stock' | 'history';

export const ProductDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const { productId } = route.params;
  const product = useProductsStore((s) => s.products.find((p) => p.id === productId));
  const { data: movements } = useProductMovements(productId);
  const [tab, setTab] = useState<Tab>('overview');

  if (!product) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Product not found</Text>
      </SafeAreaView>
    );
  }

  const stockColor = getStockColor(product);
  const status = getStockStatus(product);

  const renderMovement = (m: StockMovement) => (
    <View key={m.id} style={styles.movementCard}>
      <View style={styles.movementHeader}>
        <Text style={[styles.movementType, { color: m.type === 'receive' ? '#4CAF50' : m.type === 'dispatch' ? '#F44336' : '#2196F3' }]}>
          {m.type.toUpperCase()}
        </Text>
        <Text style={styles.movementDate}>{format(new Date(m.timestamp), 'MMM dd, hh:mm a')}</Text>
      </View>
      <Text style={styles.movementQty}>
        {m.type === 'dispatch' ? '-' : '+'}{m.quantity} units
      </Text>
      {m.reference && <Text style={styles.movementRef}>Ref: {m.reference}</Text>}
      {m.notes && <Text style={styles.movementNotes}>{m.notes}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {product.imageUrl ? (
          <FastImage source={{ uri: product.imageUrl }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={[styles.heroImage, styles.heroPlaceholder]}>
            <Text style={styles.heroPlaceholderText}>{product.name.charAt(0)}</Text>
          </View>
        )}

        <View style={styles.header}>
          <Text style={styles.name}>{product.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: stockColor + '20' }]}>
            <Text style={[styles.statusText, { color: stockColor }]}>{status.replace('-', ' ').toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {(['overview', 'stock', 'history'] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.activeTab]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabText, tab === t && styles.activeTabText]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'overview' && (
          <View style={styles.section}>
            <DetailRow label="SKU" value={product.sku} />
            <DetailRow label="Barcode" value={product.barcode} />
            <DetailRow label="Category" value={product.category} />
            <DetailRow label="Unit" value={product.unit} />
            <DetailRow label="Supplier" value={product.supplier} />
            <DetailRow label="Cost Price" value={formatCurrency(product.costPrice)} />
            <DetailRow label="Sell Price" value={formatCurrency(product.sellPrice)} />
            <DetailRow label="Reorder Point" value={String(product.reorderPoint)} />
            <DetailRow label="Total Stock" value={`${product.totalStock} units`} />
            {product.description ? (
              <View style={styles.descBox}>
                <Text style={styles.descLabel}>Description</Text>
                <Text style={styles.descText}>{product.description}</Text>
              </View>
            ) : null}
          </View>
        )}

        {tab === 'stock' && (
          <View style={styles.section}>
            {DEFAULT_WAREHOUSES.map((wh) => {
              const qty = product.stockByWarehouse[wh.id] ?? 0;
              return (
                <View key={wh.id} style={styles.warehouseRow}>
                  <View>
                    <Text style={styles.whName}>{wh.name}</Text>
                    <Text style={styles.whAddr}>{wh.address}</Text>
                  </View>
                  <Text style={[styles.whQty, { color: qty <= 0 ? '#F44336' : '#333' }]}>{qty}</Text>
                </View>
              );
            })}
          </View>
        )}

        {tab === 'history' && (
          <View style={styles.section}>
            {movements && movements.length > 0 ? (
              movements.map(renderMovement)
            ) : (
              <Text style={styles.emptyHistory}>No movement history</Text>
            )}
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]}
            onPress={() => nav.navigate('StockMovement', { productId, type: 'receive' })}
          >
            <Text style={styles.actionText}>Receive</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#F44336' }]}
            onPress={() => nav.navigate('StockMovement', { productId, type: 'dispatch' })}
          >
            <Text style={styles.actionText}>Dispatch</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#2196F3' }]}
            onPress={() => nav.navigate('StockMovement', { productId, type: 'transfer' })}
          >
            <Text style={styles.actionText}>Transfer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  notFound: { fontSize: 16, color: '#999', textAlign: 'center', marginTop: 100 },
  heroImage: { width: '100%', height: 200 },
  heroPlaceholder: { backgroundColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' },
  heroPlaceholderText: { fontSize: 64, fontWeight: '700', color: '#ccc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  name: { fontSize: 22, fontWeight: '700', color: '#1A1A2E', flex: 1 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 11, fontWeight: '700' },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8, backgroundColor: '#E8E8E8' },
  activeTab: { backgroundColor: '#2196F3' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#666' },
  activeTabText: { color: '#fff' },
  section: { padding: 16 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  detailLabel: { fontSize: 14, color: '#888' },
  detailValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  descBox: { marginTop: 16 },
  descLabel: { fontSize: 14, color: '#888', marginBottom: 4 },
  descText: { fontSize: 14, color: '#333', lineHeight: 20 },
  warehouseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  whName: { fontSize: 15, fontWeight: '600', color: '#333' },
  whAddr: { fontSize: 12, color: '#999', marginTop: 2 },
  whQty: { fontSize: 20, fontWeight: '700' },
  movementCard: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  movementHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  movementType: { fontSize: 13, fontWeight: '700' },
  movementDate: { fontSize: 12, color: '#999' },
  movementQty: { fontSize: 16, fontWeight: '600', color: '#333', marginTop: 6 },
  movementRef: { fontSize: 12, color: '#666', marginTop: 4 },
  movementNotes: { fontSize: 12, color: '#999', marginTop: 2, fontStyle: 'italic' },
  emptyHistory: { fontSize: 14, color: '#999', textAlign: 'center', marginTop: 30 },
  actions: { flexDirection: 'row', padding: 16, gap: 10 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  actionText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
