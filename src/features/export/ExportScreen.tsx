import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Share from 'react-native-share';
import { useProductsStore } from '../../stores/productsStore';
import { generateProductCSV } from '../../utils/csv';

export const ExportScreen: React.FC = () => {
  const products = useProductsStore((s) => s.products);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (products.length === 0) {
      Alert.alert('No Data', 'No products to export');
      return;
    }
    setExporting(true);
    try {
      const csv = generateProductCSV(products);
      const base64 = btoa(unescape(encodeURIComponent(csv)));
      await Share.open({
        title: 'Inventory Export',
        filename: `inventory_${new Date().toISOString().split('T')[0]}`,
        type: 'text/csv',
        url: `data:text/csv;base64,${base64}`,
      });
    } catch (e: any) {
      if (e.message !== 'User did not share') {
        Alert.alert('Error', e.message);
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Export Data</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Product Inventory CSV</Text>
        <Text style={styles.cardDesc}>
          Export all {products.length} products with SKU, barcode, category, stock levels, pricing, and reorder points.
        </Text>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExport} disabled={exporting}>
          <Text style={styles.exportText}>{exporting ? 'Preparing...' : 'Export & Share'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1A1A2E', marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  cardDesc: { fontSize: 14, color: '#666', marginTop: 8, lineHeight: 20 },
  exportBtn: { marginTop: 20, backgroundColor: '#2196F3', padding: 16, borderRadius: 12, alignItems: 'center' },
  exportText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
