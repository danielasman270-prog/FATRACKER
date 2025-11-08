import React, { useState } from 'react';
import { View, Text, TextInput, Button, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import BarcodeScannerModal from './BarcodeScannerModal';
import { calculateDepreciation } from '../utils/depreciation';

export default function AssetForm({ onAddAsset }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [life, setLife] = useState('');
  const [image, setImage] = useState(null);
  const [barcodeModal, setBarcodeModal] = useState(false);
  const [tag, setTag] = useState('');

  const pickImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.6
      });
      if (!res.canceled) setImage(res.assets[0].uri);
    } catch (e) {
      Alert.alert('Gagal ambil gambar');
    }
  };

  const takePhoto = async () => {
    try {
      const res = await ImagePicker.launchCameraAsync({ quality: 0.6 });
      if (!res.canceled) setImage(res.assets[0].uri);
    } catch (e) {
      Alert.alert('Gagal mengambil foto');
    }
  };

  const onScan = (data) => {
    setTag(data);
    setBarcodeModal(false);
  };

  const handleAdd = () => {
    if (!name || !price || !life) {
      Alert.alert('Lengkapi nama, harga, dan masa manfaat.');
      return;
    }
    const { commercial, fiscal } = calculateDepreciation(parseFloat(price), parseFloat(life));
    const asset = {
      id: Date.now().toString(),
      name, price: parseFloat(price), life: parseFloat(life),
      image, tag, commercial, fiscal, createdAt: new Date().toISOString()
    };
    onAddAsset(asset);
    setName(''); setPrice(''); setLife(''); setImage(null); setTag('');
  };

  return (
    <View style={{ marginBottom: 20 }}>
      <Text>Nama Aset</Text>
      <TextInput value={name} onChangeText={setName} style={{ borderWidth:1, padding:8, marginBottom:6 }} />
      <Text>Harga Perolehan (angka)</Text>
      <TextInput value={price} onChangeText={setPrice} keyboardType='numeric' style={{ borderWidth:1, padding:8, marginBottom:6 }} />
      <Text>Umur Manfaat (tahun)</Text>
      <TextInput value={life} onChangeText={setLife} keyboardType='numeric' style={{ borderWidth:1, padding:8, marginBottom:6 }} />
      <Text>Tag / Barcode</Text>
      <TextInput value={tag} onChangeText={setTag} style={{ borderWidth:1, padding:8, marginBottom:6 }} />
      <Button title='Scan Barcode' onPress={() => setBarcodeModal(true)} />
      <View style={{ height: 8 }} />
      <Button title='Pilih Gambar dari Galeri' onPress={pickImage} />
      <View style={{ height: 8 }} />
      <Button title='Ambil Foto' onPress={takePhoto} />
      {image ? <Image source={{ uri: image }} style={{ width: 120, height: 100, marginTop:8 }} /> : null}
      <View style={{ height: 10 }} />
      <Button title='Tambah Aset' onPress={handleAdd} />
      <BarcodeScannerModal visible={barcodeModal} onClose={() => setBarcodeModal(false)} onScanned={onScan} />
    </View>
  );
}
