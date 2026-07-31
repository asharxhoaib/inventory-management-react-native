import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSyncStore } from '../stores/syncStore';

const statusConfig = {
  synced: { color: '#4CAF50', label: 'Synced' },
  pending: { color: '#FF9800', label: 'Pending' },
  syncing: { color: '#2196F3', label: 'Syncing...' },
  error: { color: '#F44336', label: 'Sync Error' },
};

export const SyncIndicator: React.FC = () => {
  const { status, pendingCount } = useSyncStore();
  const { color, label } = statusConfig[status];

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>
        {label}{pendingCount > 0 ? ` (${pendingCount})` : ''}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  text: { fontSize: 12, fontWeight: '500' },
});
