import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useLowStockAlerts } from '../../hooks/useDashboard';
import type { LowStockAlert } from '../../types';

export const AlertsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { data: alerts } = useLowStockAlerts();

  const renderAlert = ({ item }: { item: LowStockAlert }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <Text style={styles.name}>{item.productName}</Text>
        <Text style={styles.sku}>{item.sku}</Text>
        <View style={styles.stockRow}>
          <Text style={styles.currentLabel}>Current: </Text>
          <Text style={styles.currentValue}>{item.currentStock}</Text>
          <Text style={styles.reorderLabel}> / Reorder: </Text>
          <Text style={styles.reorderValue}>{item.reorderPoint}</Text>
        </View>
        <Text style={styles.deficit}>Need {item.deficit} more units</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.viewBtn}
          onPress={() => nav.navigate('ProductDetail', { productId: item.productId })}
        >
          <Text style={styles.viewText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.orderBtn}
          onPress={() => nav.navigate('StockMovement', { productId: item.productId, type: 'receive' })}
        >
          <Text style={styles.orderText}>Reorder</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Low Stock Alerts</Text>
      <FlatList
        data={alerts}
        keyExtractor={(item) => item.productId}
        renderItem={renderAlert}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>All products are well stocked!</Text>}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  title: { fontSize: 24, fontWeight: '700', color: '#1A1A2E', padding: 16 },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3 },
  cardLeft: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#333' },
  sku: { fontSize: 12, color: '#999', marginTop: 2 },
  stockRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  currentLabel: { fontSize: 13, color: '#666' },
  currentValue: { fontSize: 15, fontWeight: '700', color: '#F44336' },
  reorderLabel: { fontSize: 13, color: '#666' },
  reorderValue: { fontSize: 15, fontWeight: '600', color: '#333' },
  deficit: { fontSize: 13, color: '#FF9800', marginTop: 4, fontWeight: '500' },
  actions: { justifyContent: 'center', gap: 8 },
  viewBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: '#E3F2FD' },
  viewText: { color: '#1976D2', fontWeight: '600', fontSize: 13 },
  orderBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: '#4CAF50' },
  orderText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  empty: { fontSize: 16, color: '#4CAF50', textAlign: 'center', marginTop: 60 },
});
