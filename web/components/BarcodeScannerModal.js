import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, Alert } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';

export default function BarcodeScannerModal({ visible, onClose, onScanned }) {
  const [hasPerm, setHasPerm] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPerm(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ data }) => {
    onScanned(data);
  };

  return (
    <Modal visible={visible} animationType='slide'>
      <View style={{ flex:1 }}>
        <View style={{ padding:12 }}>
          <Text style={{fontWeight:'700', marginBottom:8}}>Pindai Barcode</Text>
          <TouchableOpacity onPress={onClose} style={{ marginBottom:10 }}>
            <Text style={{ color:'#007aff' }}>Tutup</Text>
          </TouchableOpacity>
        </View>
        {hasPerm === false ? (
          <View style={{ padding:20 }}><Text>Perlu izin kamera. Cek pengaturan.</Text></View>
        ) : (
          <BarCodeScanner onBarCodeScanned={handleBarCodeScanned} style={{ flex:1 }} />
        )}
      </View>
    </Modal>
  );
}
