import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { subscribeToActivityUpdates, getActividades } from '@/mvc/Controller';

export default function ActividadScreen() {
  const [actividades, setActividades] = useState<any[]>(getActividades(1));

  useEffect(() => {
    const unsub = subscribeToActivityUpdates((list: any[]) => setActividades(list));
    return () => {
      unsub();
    };
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Actividad del Usuario</Text>
        <Text style={styles.subtitle}>Puntos y acciones registradas en tiempo real</Text>
      </View>

      <View style={styles.list}>
        {actividades.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Aún no hay actividades registradas</Text>
          </View>
        ) : (
          actividades.map((a: any) => (
            <View key={a.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>+{a.puntos} puntos</Text>
                <Text style={styles.itemTime}>{new Date(a.timestamp).toLocaleString()}</Text>
              </View>
              <Text style={styles.itemDetail}>{a.detalle}</Text>
              <Text style={styles.itemType}>Tipo: {a.tipo}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 24,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
  },
  item: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 6,
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  itemTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  itemDetail: {
    fontSize: 14,
    color: '#374151',
  },
  itemType: {
    fontSize: 12,
    color: '#6b7280',
  },
});