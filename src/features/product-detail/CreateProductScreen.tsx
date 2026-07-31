import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useCreateProduct } from '../../hooks/useProducts';
import { CATEGORIES } from '../../config/constants';

export const CreateProductScreen: React.FC = () => {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const barcode = route.params?.barcode ?? '';
  const createMutation = useCreateProduct();

  const [form, setForm] = useState({
    name: '',
    sku: '',
    barcode,
    description: '',
    category: CATEGORIES[0],
    unit: 'pcs',
    imageUrl: null as string | null,
    costPrice: '',
    sellPrice: '',
    reorderPoint: '',
    supplier: '',
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleCreate = async () => {
    if (!form.name || !form.sku) {
      Alert.alert('Error', 'Name and SKU are required');
      return;
    }
    try {
      await createMutation.mutateAsync({
        name: form.name,
        sku: form.sku,
        barcode: form.barcode,
        description: form.description,
        category: form.category,
        unit: form.unit,
        imageUrl: form.imageUrl,
        costPrice: parseFloat(form.costPrice) || 0,
        sellPrice: parseFloat(form.sellPrice) || 0,
        reorderPoint: parseInt(form.reorderPoint, 10) || 10,
        supplier: form.supplier,
        stockByWarehouse: {},
      });
      Alert.alert('Success', 'Product created');
      nav.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>New Product</Text>

        <Text style={styles.label}>Name *</Text>
        <TextInput style={styles.input} value={form.name} onChangeText={(v) => update('name', v)} />

        <Text style={styles.label}>SKU *</Text>
        <TextInput style={styles.input} value={form.sku} onChangeText={(v) => update('sku', v)} />

        <Text style={styles.label}>Barcode</Text>
        <TextInput style={styles.input} value={form.barcode} onChangeText={(v) => update('barcode', v)} />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chipsRow}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, form.category === c && styles.activeChip]}
              onPress={() => setForm((f) => ({ ...f, category: c }))}
            >
              <Text style={[styles.chipText, form.category === c && styles.activeChipText]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Unit</Text>
        <TextInput style={styles.input} value={form.unit} onChangeText={(v) => update('unit', v)} />

        <Text style={styles.label}>Cost Price</Text>
        <TextInput style={styles.input} value={form.costPrice} onChangeText={(v) => update('costPrice', v)} keyboardType="numeric" />

        <Text style={styles.label}>Sell Price</Text>
        <TextInput style={styles.input} value={form.sellPrice} onChangeText={(v) => update('sellPrice', v)} keyboardType="numeric" />

        <Text style={styles.label}>Reorder Point</Text>
        <TextInput style={styles.input} value={form.reorderPoint} onChangeText={(v) => update('reorderPoint', v)} keyboardType="numeric" />

        <Text style={styles.label}>Supplier</Text>
        <TextInput style={styles.input} value={form.supplier} onChangeText={(v) => update('supplier', v)} />

        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, styles.textArea]} value={form.description} onChangeText={(v) => update('description', v)} multiline numberOfLines={4} />

        <TouchableOpacity style={styles.submitBtn} onPress={handleCreate} disabled={createMutation.isPending}>
          <Text style={styles.submitText}>{createMutation.isPending ? 'Creating...' : 'Create Product'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#1A1A2E', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, fontSize: 15, borderWidth: 1, borderColor: '#E0E0E0' },
  textArea: { height: 100, textAlignVertical: 'top' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: '#E8E8E8' },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 12, color: '#666' },
  activeChipText: { color: '#fff' },
  submitBtn: { marginTop: 24, backgroundColor: '#4CAF50', padding: 16, borderRadius: 12, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
