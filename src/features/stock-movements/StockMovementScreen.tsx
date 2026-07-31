import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useCreateMovement } from '../../hooks/useStockMovements';
import { useProductsStore } from '../../stores/productsStore';
import { DEFAULT_WAREHOUSES } from '../../config/constants';
import type { MovementType } from '../../types';

export const StockMovementScreen: React.FC = () => {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const { productId, type: initialType } = route.params ?? {};
  const products = useProductsStore((s) => s.products);
  const createMovement = useCreateMovement();

  const [type, setType] = useState<MovementType>(initialType ?? 'receive');
  const [selectedProductId, setSelectedProductId] = useState<string>(productId ?? '');
  const [quantity, setQuantity] = useState('');
  const [warehouseId, setWarehouseId] = useState(DEFAULT_WAREHOUSES[0].id);
  const [destWarehouseId, setDestWarehouseId] = useState(DEFAULT_WAREHOUSES[1]?.id ?? '');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const searchResults = searchQuery
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchQuery.toLowerCase()),
      ).slice(0, 5)
    : [];

  const handleSubmit = async () => {
    if (!selectedProductId || !quantity) {
      Alert.alert('Error', 'Product and quantity are required');
      return;
    }
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Error', 'Enter a valid quantity');
      return;
    }
    if (type === 'transfer' && warehouseId === destWarehouseId) {
      Alert.alert('Error', 'Source and destination must differ');
      return;
    }

    try {
      await createMovement.mutateAsync({
        productId: selectedProductId,
        type,
        quantity: qty,
        warehouseId,
        destinationWarehouseId: type === 'transfer' ? destWarehouseId : undefined,
        reference,
        notes,
      });
      Alert.alert('Success', `Stock ${type} recorded`);
      nav.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const types: MovementType[] = ['receive', 'dispatch', 'transfer', 'adjust'];
  const typeColors: Record<MovementType, string> = {
    receive: '#4CAF50',
    dispatch: '#F44336',
    transfer: '#2196F3',
    adjust: '#FF9800',
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Stock Movement</Text>

        <Text style={styles.label}>Type</Text>
        <View style={styles.typeRow}>
          {types.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeChip, type === t && { backgroundColor: typeColors[t] }]}
              onPress={() => setType(t)}
            >
              <Text style={[styles.typeText, type === t && { color: '#fff' }]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {!selectedProduct ? (
          <>
            <Text style={styles.label}>Search Product</Text>
            <TextInput
              style={styles.input}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by name or SKU..."
            />
            {searchResults.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={styles.searchResult}
                onPress={() => {
                  setSelectedProductId(p.id);
                  setSearchQuery('');
                }}
              >
                <Text style={styles.searchName}>{p.name}</Text>
                <Text style={styles.searchSku}>{p.sku}</Text>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <View style={styles.selectedProduct}>
            <Text style={styles.selectedName}>{selectedProduct.name}</Text>
            <Text style={styles.selectedSku}>SKU: {selectedProduct.sku}</Text>
            <TouchableOpacity onPress={() => setSelectedProductId('')}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.label}>Quantity</Text>
        <TextInput
          style={styles.input}
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
          placeholder={type === 'adjust' ? 'New absolute count' : 'Enter quantity'}
        />

        <Text style={styles.label}>{type === 'transfer' ? 'Source Warehouse' : 'Warehouse'}</Text>
        <View style={styles.chipsRow}>
          {DEFAULT_WAREHOUSES.map((wh) => (
            <TouchableOpacity
              key={wh.id}
              style={[styles.chip, warehouseId === wh.id && styles.activeChip]}
              onPress={() => setWarehouseId(wh.id)}
            >
              <Text style={[styles.chipText, warehouseId === wh.id && styles.activeChipText]}>{wh.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {type === 'transfer' && (
          <>
            <Text style={styles.label}>Destination Warehouse</Text>
            <View style={styles.chipsRow}>
              {DEFAULT_WAREHOUSES.filter((w) => w.id !== warehouseId).map((wh) => (
                <TouchableOpacity
                  key={wh.id}
                  style={[styles.chip, destWarehouseId === wh.id && styles.activeChip]}
                  onPress={() => setDestWarehouseId(wh.id)}
                >
                  <Text style={[styles.chipText, destWarehouseId === wh.id && styles.activeChipText]}>{wh.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Text style={styles.label}>Reference</Text>
        <TextInput style={styles.input} value={reference} onChangeText={setReference} placeholder="PO#, Invoice#, etc." />

        <Text style={styles.label}>Notes</Text>
        <TextInput style={[styles.input, styles.textArea]} value={notes} onChangeText={setNotes} multiline numberOfLines={3} />

        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: typeColors[type] }]} onPress={handleSubmit} disabled={createMovement.isPending}>
          <Text style={styles.submitText}>{createMovement.isPending ? 'Processing...' : `Record ${type.charAt(0).toUpperCase() + type.slice(1)}`}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1A1A2E', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, fontSize: 15, borderWidth: 1, borderColor: '#E0E0E0' },
  textArea: { height: 80, textAlignVertical: 'top' },
  typeRow: { flexDirection: 'row', gap: 8 },
  typeChip: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', backgroundColor: '#E8E8E8' },
  typeText: { fontSize: 13, fontWeight: '600', color: '#666' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E8E8E8' },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 13, color: '#666' },
  activeChipText: { color: '#fff' },
  searchResult: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginTop: 4, borderWidth: 1, borderColor: '#E0E0E0' },
  searchName: { fontSize: 15, fontWeight: '600', color: '#333' },
  searchSku: { fontSize: 12, color: '#999' },
  selectedProduct: { backgroundColor: '#E3F2FD', padding: 14, borderRadius: 10, marginTop: 8 },
  selectedName: { fontSize: 16, fontWeight: '600', color: '#1565C0' },
  selectedSku: { fontSize: 13, color: '#42A5F5', marginTop: 2 },
  changeLink: { color: '#F44336', fontSize: 13, marginTop: 6, fontWeight: '600' },
  submitBtn: { marginTop: 24, padding: 16, borderRadius: 12, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
