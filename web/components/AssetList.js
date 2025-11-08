import React from 'react';
import { View, Text, Image } from 'react-native';

export default function AssetList({ assets }) {
  if (!assets || assets.length === 0) return <Text style={{color:'#666'}}>Belum ada aset.</Text>;
  return (
    <View>
      {assets.map((a) => (
        <View key={a.id} style={{ borderWidth:1, padding:10, marginBottom:10 }}>
          {a.image ? <Image source={{ uri: a.image }} style={{ width:80, height:80, marginBottom:6 }} /> : null}
          <Text style={{ fontWeight:'700' }}>{a.name}</Text>
          <Text>Tag: {a.tag || '-'}</Text>
          <Text>Harga: Rp{Number(a.price).toLocaleString('id-ID')}</Text>
          <Text>Umur: {a.life} tahun</Text>
          <Text>Penyusutan Komersial (tahun): Rp{Number(a.commercial).toLocaleString('id-ID')}</Text>
          <Text>Penyusutan Fiskal (tahun): Rp{Number(a.fiscal).toLocaleString('id-ID')}</Text>
        </View>
      ))}
    </View>
  );
}
