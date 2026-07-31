import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { DEFAULT_WAREHOUSES } from '../config/constants';
import { useDashboardStore } from '../stores/dashboardStore';

export const WarehousePicker: React.FC = () => {
  const { selectedWarehouse, setSelectedWarehouse } = useDashboardStore();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      <TouchableOpacity
        style={[styles.chip, !selectedWarehouse && styles.activeChip]}
        onPress={() => setSelectedWarehouse(null)}
      >
        <Text style={[styles.chipText, !selectedWarehouse && styles.activeText]}>All</Text>
      </TouchableOpacity>
      {DEFAULT_WAREHOUSES.map((wh) => (
        <TouchableOpacity
          key={wh.id}
          style={[styles.chip, selectedWarehouse === wh.id && styles.activeChip]}
          onPress={() => setSelectedWarehouse(wh.id)}
        >
          <Text style={[styles.chipText, selectedWarehouse === wh.id && styles.activeText]}>
            {wh.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E8E8E8' },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 13, color: '#666', fontWeight: '500' },
  activeText: { color: '#fff' },
});
