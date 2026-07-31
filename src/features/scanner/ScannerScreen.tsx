import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { useNavigation } from '@react-navigation/native';
import { useScannerStore } from '../../stores/scannerStore';
import { useProductsStore } from '../../stores/productsStore';
import { productsApi } from '../../services/api';

export const ScannerScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const device = useCameraDevice('back');
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const products = useProductsStore((s) => s.products);
  const { setScannedBarcode, setScannedProduct } = useScannerStore();

  const onCodeScanned = useCallback(
    async (codes: Array<{ value?: string }>) => {
      if (scanned || loading || !codes[0]?.value) return;
      setScanned(true);
      setLoading(true);
      const barcode = codes[0].value;
      setScannedBarcode(barcode);

      const local = products.find((p) => p.barcode === barcode);
      if (local) {
        setScannedProduct(local);
        setLoading(false);
        showActions(local.id, local.name, barcode);
        return;
      }

      try {
        const remote = await productsApi.getByBarcode(barcode);
        if (remote) {
          setScannedProduct(remote);
          showActions(remote.id, remote.name, barcode);
        } else {
          Alert.alert('Not Found', `No product with barcode ${barcode}`, [
            { text: 'Create Product', onPress: () => nav.navigate('CreateProduct', { barcode }) },
            { text: 'Scan Again', onPress: () => setScanned(false) },
          ]);
        }
      } catch {
        Alert.alert('Offline', 'Product not found locally. Try again when online.', [
          { text: 'OK', onPress: () => setScanned(false) },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [scanned, loading, products, nav, setScannedBarcode, setScannedProduct],
  );

  const showActions = (productId: string, name: string, barcode: string) => {
    Alert.alert(name, `Barcode: ${barcode}`, [
      { text: 'View', onPress: () => nav.navigate('ProductDetail', { productId }) },
      { text: 'Receive Stock', onPress: () => nav.navigate('StockMovement', { productId, type: 'receive' }) },
      { text: 'Dispatch', onPress: () => nav.navigate('StockMovement', { productId, type: 'dispatch' }) },
      { text: 'Scan Again', onPress: () => setScanned(false) },
    ]);
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['ean-13', 'ean-8', 'upc-a', 'upc-e', 'code-128', 'code-39', 'qr'],
    onCodeScanned,
  });

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>No camera available</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!scanned}
        codeScanner={codeScanner}
      />
      <View style={styles.overlay}>
        <View style={styles.scanRegion}>
          <View style={styles.scanFrame} />
        </View>
        <View style={styles.bottomBar}>
          <Text style={styles.hint}>
            {loading ? 'Looking up product...' : 'Point at a barcode to scan'}
          </Text>
          <TouchableOpacity style={styles.closeBtn} onPress={() => nav.goBack()}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between' },
  scanRegion: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scanFrame: { width: 280, height: 160, borderWidth: 3, borderColor: '#4CAF50', borderRadius: 12 },
  bottomBar: { backgroundColor: 'rgba(0,0,0,0.8)', padding: 24, alignItems: 'center' },
  hint: { color: '#fff', fontSize: 16, marginBottom: 16 },
  closeBtn: { backgroundColor: '#F44336', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8 },
  closeText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  errorText: { color: '#F44336', fontSize: 16, textAlign: 'center', marginTop: 100 },
});
