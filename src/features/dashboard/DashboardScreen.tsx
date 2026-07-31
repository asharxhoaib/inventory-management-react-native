import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart, LineChart, BarChart } from 'react-native-chart-kit';
import { useNavigation } from '@react-navigation/native';
import { useDashboard, useLowStockAlerts } from '../../hooks/useDashboard';
import { useDashboardStore } from '../../stores/dashboardStore';
import { StatsCard } from '../../components/StatsCard';
import { SyncIndicator } from '../../components/SyncIndicator';
import { WarehousePicker } from '../../components/WarehousePicker';
import { formatCurrency } from '../../utils/stock';
import { format } from 'date-fns';
import type { StockMovement } from '../../types';

const screenWidth = Dimensions.get('window').width - 32;
const chartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
  labelColor: () => '#666',
  barPercentage: 0.6,
  decimalPlaces: 0,
};

const PIE_COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0', '#00BCD4', '#FF5722', '#607D8B'];

export const DashboardScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { data: dashData } = useDashboard();
  const { data: alerts } = useLowStockAlerts();
  const dashboard = useDashboardStore((s) => s.data);

  const pieData = dashboard
    ? Object.entries(dashboard.stockValueByCategory).map(([name, value], i) => ({
        name,
        value,
        color: PIE_COLORS[i % PIE_COLORS.length],
        legendFontColor: '#333',
      }))
    : [];

  const lineData = dashboard
    ? {
        labels: dashboard.movementsOverTime.slice(-7).map((m) => format(new Date(m.date), 'dd')),
        datasets: [{ data: dashboard.movementsOverTime.slice(-7).map((m) => m.count), strokeWidth: 2 }],
      }
    : null;

  const barData = dashboard
    ? {
        labels: dashboard.topProducts.slice(0, 5).map((p) => p.name.slice(0, 8)),
        datasets: [{ data: dashboard.topProducts.slice(0, 5).map((p) => p.stock) }],
      }
    : null;

  const renderMovement = ({ item }: { item: StockMovement }) => (
    <View style={styles.movementRow}>
      <View style={[styles.moveDot, { backgroundColor: item.type === 'receive' ? '#4CAF50' : item.type === 'dispatch' ? '#F44336' : '#2196F3' }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.moveName}>{item.productName}</Text>
        <Text style={styles.moveDetail}>{item.type} · {item.quantity} units</Text>
      </View>
      <Text style={styles.moveTime}>{format(new Date(item.timestamp), 'hh:mm a')}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <SyncIndicator />
        <WarehousePicker />
        <Text style={styles.title}>Dashboard</Text>

        {dashboard && (
          <>
            <View style={styles.cardsRow}>
              <StatsCard label="Products" value={dashboard.totalProducts} icon="📦" />
              <StatsCard label="Stock Value" value={formatCurrency(dashboard.totalStockValue)} icon="💰" color="#4CAF50" />
            </View>
            <View style={styles.cardsRow}>
              <StatsCard label="Low Stock" value={dashboard.lowStockCount} icon="⚠️" color="#FF9800" />
              <StatsCard label="Movements" value={dashboard.recentMovements.length} icon="🔄" color="#2196F3" />
            </View>
          </>
        )}

        {pieData.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Stock Value by Category</Text>
            <View style={styles.chartCard}>
              <PieChart
                data={pieData}
                width={screenWidth - 32}
                height={200}
                chartConfig={chartConfig}
                accessor="value"
                backgroundColor="transparent"
                paddingLeft="10"
              />
            </View>
          </>
        )}

        {lineData && (
          <>
            <Text style={styles.sectionTitle}>Movements Over Time</Text>
            <View style={styles.chartCard}>
              <LineChart
                data={lineData}
                width={screenWidth - 32}
                height={200}
                chartConfig={{ ...chartConfig, color: (o = 1) => `rgba(76,175,80,${o})` }}
                bezier
                style={styles.chart}
              />
            </View>
          </>
        )}

        {barData && (
          <>
            <Text style={styles.sectionTitle}>Top Products by Stock</Text>
            <View style={styles.chartCard}>
              <BarChart
                data={barData}
                width={screenWidth - 32}
                height={200}
                chartConfig={chartConfig}
                yAxisLabel=""
                yAxisSuffix=""
                style={styles.chart}
              />
            </View>
          </>
        )}

        {alerts && alerts.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Low Stock Alerts</Text>
              <TouchableOpacity onPress={() => nav.navigate('Alerts')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {alerts.slice(0, 5).map((a) => (
              <TouchableOpacity
                key={a.productId}
                style={styles.alertCard}
                onPress={() => nav.navigate('ProductDetail', { productId: a.productId })}
              >
                <View>
                  <Text style={styles.alertName}>{a.productName}</Text>
                  <Text style={styles.alertSku}>{a.sku}</Text>
                </View>
                <View style={styles.alertRight}>
                  <Text style={styles.alertStock}>{a.currentStock}</Text>
                  <Text style={styles.alertReorder}>/ {a.reorderPoint}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {dashboard && dashboard.recentMovements.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Recent Movements</Text>
            {dashboard.recentMovements.slice(0, 10).map((m) => (
              <View key={m.id}>{renderMovement({ item: m })}</View>
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  title: { fontSize: 24, fontWeight: '700', color: '#1A1A2E', paddingHorizontal: 16, marginBottom: 12 },
  cardsRow: { flexDirection: 'row', paddingHorizontal: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#333', paddingHorizontal: 16, marginTop: 20, marginBottom: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 16 },
  seeAll: { color: '#2196F3', fontSize: 14, fontWeight: '600' },
  chartCard: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 12, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3 },
  chart: { borderRadius: 12 },
  alertCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF3E0', marginHorizontal: 16, marginBottom: 8, padding: 14, borderRadius: 10 },
  alertName: { fontSize: 15, fontWeight: '600', color: '#E65100' },
  alertSku: { fontSize: 12, color: '#FF8F00', marginTop: 2 },
  alertRight: { flexDirection: 'row', alignItems: 'baseline' },
  alertStock: { fontSize: 20, fontWeight: '700', color: '#F44336' },
  alertReorder: { fontSize: 14, color: '#999', marginLeft: 2 },
  movementRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  moveDot: { width: 10, height: 10, borderRadius: 5 },
  moveName: { fontSize: 14, fontWeight: '600', color: '#333' },
  moveDetail: { fontSize: 12, color: '#888' },
  moveTime: { fontSize: 12, color: '#999' },
});
