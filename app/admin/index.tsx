import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { getPuntosReciclaje, adminAddPunto, adminUpdatePunto, adminRemovePunto } from '@/mvc/Controller';

export default function AdminScreen() {
  const [puntos, setPuntos] = useState(getPuntosReciclaje());
  const [form, setForm] = useState({ nombre: '', tipo_residuo: '', latitud: '', longitud: '', codigo_qr: '' });
  const refresh = () => setPuntos([...getPuntosReciclaje()]);
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Administración</Text><Text style={styles.subtitle}>Gestión de puntos de reciclaje</Text></View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Agregar punto</Text>
        {['nombre','tipo_residuo','latitud','longitud','codigo_qr'].map(k => (
          <TextInput key={k} style={styles.input} placeholder={k} value={(form as any)[k]} onChangeText={t => setForm({ ...form, [k]: t })} />
        ))}
        <TouchableOpacity style={styles.button} onPress={() => {
          const payload = {
            nombre: form.nombre.trim(),
            tipo_residuo: form.tipo_residuo.trim(),
            latitud: Number(form.latitud),
            longitud: Number(form.longitud),
            codigo_qr: form.codigo_qr.trim(),
          };
          const res = adminAddPunto(payload as any);
          if (res.ok) { setForm({ nombre:'', tipo_residuo:'', latitud:'', longitud:'', codigo_qr:'' }); refresh(); }
        }}>
          <Text style={styles.buttonText}>Agregar</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lista de puntos</Text>
        {puntos.map(p => (
          <View key={p.id} style={styles.card}>
            <Text style={styles.cardTitle}>{p.nombre}</Text>
            <Text style={styles.cardText}>Tipo: {p.tipo_residuo}</Text>
            <Text style={styles.cardText}>Lat: {p.latitud} Lng: {p.longitud}</Text>
            <Text style={styles.cardText}>QR: {p.codigo_qr}</Text>
            <View style={styles.row}>
              <TouchableOpacity style={[styles.button, styles.secondary]} onPress={() => { adminRemovePunto(p.id); refresh(); }}><Text style={styles.buttonText}>Eliminar</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { padding: 24, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  title: { fontSize: 24, fontWeight: '600', color: '#1f2937' },
  subtitle: { fontSize: 14, color: '#6b7280' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1f2937', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, marginBottom: 8 },
  button: { backgroundColor: '#16a34a', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  secondary: { backgroundColor: '#ef4444' },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  cardText: { fontSize: 12, color: '#6b7280' },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
});

