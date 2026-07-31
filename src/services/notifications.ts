import notifee, { AndroidImportance } from '@notifee/react-native';
import type { LowStockAlert } from '../types';

async function getChannel(): Promise<string> {
  return notifee.createChannel({
    id: 'inventory',
    name: 'Inventory Alerts',
    importance: AndroidImportance.HIGH,
  });
}

export async function notifyLowStock(alerts: LowStockAlert[]): Promise<void> {
  if (alerts.length === 0) return;
  const channelId = await getChannel();
  await notifee.displayNotification({
    title: 'Low Stock Alert',
    body: `${alerts.length} product(s) below reorder point`,
    android: { channelId, smallIcon: 'ic_notification' },
    ios: { sound: 'default' },
  });
}

export async function notifySyncConflict(productName: string): Promise<void> {
  const channelId = await getChannel();
  await notifee.displayNotification({
    title: 'Sync Conflict',
    body: `"${productName}" was updated on server. Server version kept.`,
    android: { channelId },
  });
}
