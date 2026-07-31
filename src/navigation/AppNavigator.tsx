import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { DashboardScreen } from '../features/dashboard/DashboardScreen';
import { CatalogScreen } from '../features/catalog/CatalogScreen';
import { ScannerScreen } from '../features/scanner/ScannerScreen';
import { ProductDetailScreen } from '../features/product-detail/ProductDetailScreen';
import { CreateProductScreen } from '../features/product-detail/CreateProductScreen';
import { StockMovementScreen } from '../features/stock-movements/StockMovementScreen';
import { StockTakeScreen } from '../features/stock-take/StockTakeScreen';
import { AlertsScreen } from '../features/alerts/AlertsScreen';
import { ExportScreen } from '../features/export/ExportScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabIcon = (name: string, focused: boolean) => {
  const icons: Record<string, string> = {
    Dashboard: '📊',
    Catalog: '📦',
    'Stock Take': '📋',
    Alerts: '⚠️',
    Export: '📤',
  };
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{icons[name] ?? '•'}</Text>;
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => tabIcon(route.name, focused),
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#999',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Catalog" component={CatalogScreen} />
      <Tab.Screen name="Stock Take" component={StockTakeScreen} />
      <Tab.Screen name="Alerts" component={AlertsScreen} />
      <Tab.Screen name="Export" component={ExportScreen} />
    </Tab.Navigator>
  );
}

export const AppNavigator: React.FC = () => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerBackTitle: 'Back' }}>
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Scanner" component={ScannerScreen} options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product' }} />
      <Stack.Screen name="CreateProduct" component={CreateProductScreen} options={{ title: 'New Product' }} />
      <Stack.Screen name="StockMovement" component={StockMovementScreen} options={{ title: 'Stock Movement' }} />
    </Stack.Navigator>
  </NavigationContainer>
);
