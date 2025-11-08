import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import AssetForm from './components/AssetForm';
import AssetList from './components/AssetList';

export default function App() {
  const [assets, setAssets] = useState([]);

  const addAsset = (asset) => {
    setAssets([asset, ...assets]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>e-Aset Tracker</Text>
      <AssetForm onAddAsset={addAsset} />
      <AssetList assets={assets} />
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 40, backgroundColor: '#fff' },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 12 }
});
