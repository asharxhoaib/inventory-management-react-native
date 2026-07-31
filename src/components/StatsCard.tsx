import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  label: string;
  value: string | number;
  color?: string;
  icon?: string;
}

export const StatsCard: React.FC<Props> = ({ label, value, color = '#333', icon }) => (
  <View style={styles.card}>
    {icon && <Text style={styles.icon}>{icon}</Text>}
    <Text style={[styles.value, { color }]}>{value}</Text>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    margin: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: { fontSize: 24, marginBottom: 4 },
  value: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 11, color: '#888', marginTop: 4, textAlign: 'center' },
});
