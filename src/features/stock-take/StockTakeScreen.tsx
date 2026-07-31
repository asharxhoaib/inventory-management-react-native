import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStockStore } from '../../stores/stockStore';
import { useStartStockTake, useCompleteStockTake } from '../../hooks/useStockTake';
import { DEFAULT_WAREHOUSES } from '../../config/constants';
import type { StockTakeItem } from '../../types';

export const StockTakeScreen: React.FC = () => {
  const { currentStockTake, updateStockTakeItem } = useStockStore();
  const startMutation = useStartStockTake();
  const completeMutation = useCompleteStockTake();
  const [selectedWarehouse, setSelectedWarehouse] = useState(DEFAULT_WAREHOUSES[0].id);

  const handleStart = async () => {
    try {
      await startMutation.mutateAsync(selectedWarehouse);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const handleComplete = async () => {
    const uncounted = currentStockTake?.items.filter((i) => i.actualQty === null).length ?? 0;
    if (uncounted > 0) {
      Alert.alert('Incomplete', `${uncounted} items not yet counted. Continue anyway?`, [
        { text: 'Cancel' },
        { text: 'Complete', onPress: doComplete },
      ]);
    } else {
      doComplete();
    }
  };

  const doComplete = async () => {
    try {
      await completeMutation.mutateAsync();
      Alert.alert('Done', 'Stock take completed. Adjustments generated.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: StockTakeItem }) => {
      const variance = item.actualQty !== null ? item.actualQty - item.expectedQty : null;
      return (
        <View style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.productName}</Text>
              <Text style={styles.itemSku}>SKU: {item.sku}</Text>
            </View>
            {item.scanned && <Text style={styles.scannedBadge}>Counted</Text>}
          </View>
          <View style={styles.countRow}>
            <View style={styles.countCol}>
              <Text style={styles.countLabel}>Expected</Text>
              <Text style={styles.countValue}>{item.expectedQty}</Text>
            </View>
            <View style={styles.countCol}>
              <Text style={styles.countLabel}>Actual</Text>
              <TextInput
                style={styles.countInput}
                keyboardType="numeric"
                value={item.actualQty !== null ? String(item.actualQty) : ''}
                onChangeText={(v) => {
                  const n = parseInt(v, 10);
                  if (!isNaN(n)) updateStockTakeItem(item.productId, n);
                }}
                placeholder="-"
              />
            </View>
            <View style={styles.countCol}>
              <Text style={styles.countLabel}>Variance</Text>
              <Text
                style={[
                  styles.countValue,
                  {
                    color:
                      variance === null ? '#999' : variance === 0 ? '#4CAF50' : variance > 0 ? '#2196F3' : '#F44336',
                  },
                ]}
              >
                {variance !== null ? (variance > 0 ? `+${variance}` : String(variance)) : '-'}
              </Text>
            </View>
          </View>
        </View>
      );
    },
    [updateStockTakeItem],
  );

  if (!currentStockTake) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Stock Take</Text>
        <Text style={styles.subtitle}>Select a warehouse to begin counting</Text>
        <View style={styles.chipsRow}>
          {DEFAULT_WAREHOUSES.map((wh) => (
            <TouchableOpacity
              key={wh.id}
              style={[styles.chip, selectedWarehouse === wh.id && styles.activeChip]}
              onPress={() => setSelectedWarehouse(wh.id)}
            >
              <Text style={[styles.chipText, selectedWarehouse === wh.id && styles.activeChipText]}>
                {wh.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.startBtn} onPress={handleStart} disabled={startMutation.isPending}>
          <Text style={styles.startText}>{startMutation.isPending ? 'Starting...' : 'Start Stock Take'}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const counted = currentStockTake.items.filter((i) => i.actualQty !== null).length;
  const total = currentStockTake.items.length;
  const totalVariance = currentStockTake.items
    .filter((i) => i.actualQty !== null)
    .reduce((sum, i) => sum + Math.abs(i.actualQty! - i.expectedQty), 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Stock Take</Text>
        <Text style={styles.progress}>
          {counted}/{total} counted
        </Text>
      </View>
      <Text style={styles.warehouseLabel}>{currentStockTake.warehouseName}</Text>
      <Text style={styles.varianceTotal}>Total variance: {totalVariance} units</Text>

      <FlatList
        data={currentStockTake.items}
        keyExtractor={(item) => item.productId}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      <TouchableOpacity style={styles.completeBtn} onPress={handleComplete} disabled={completeMutation.isPending}>
        <Text style={styles.completeText}>{completeMutation.isPending ? 'Completing...' : 'Complete Stock Take'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1A1A2E' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 8, marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progress: { fontSize: 14, fontWeight: '600', color: '#2196F3' },
  warehouseLabel: { fontSize: 14, color: '#666', marginTop: 4 },
  varianceTotal: { fontSize: 13, color: '#FF9800', marginTop: 4, marginBottom: 12 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  chip: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#E8E8E8' },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 14, color: '#666', fontWeight: '500' },
  activeChipText: { color: '#fff' },
  startBtn: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 12, alignItems: 'center' },
  startText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  list: { paddingBottom: 80 },
  itemCard: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  itemName: { fontSize: 15, fontWeight: '600', color: '#333' },
  itemSku: { fontSize: 12, color: '#999', marginTop: 2 },
  scannedBadge: { fontSize: 11, fontWeight: '700', color: '#4CAF50', backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  countRow: { flexDirection: 'row', gap: 12 },
  countCol: { flex: 1, alignItems: 'center' },
  countLabel: { fontSize: 11, color: '#999', marginBottom: 4 },
  countValue: { fontSize: 18, fontWeight: '700', color: '#333' },
  countInput: { fontSize: 18, fontWeight: '700', color: '#333', textAlign: 'center', backgroundColor: '#F5F5F5', borderRadius: 8, padding: 6, width: '100%' },
  completeBtn: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  completeText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
