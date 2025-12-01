import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getPendingActivities, processPendingActivities } from '@/mvc/Queue';

export default function SincronizarScreen() {
  const [pending, setPending] = useState(getPendingActivities());
  const [message, setMessage] = useState('');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sincronización</Text>
        <Text style={styles.subtitle}>Envía actividades pendientes a la nube</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.info}>Pendientes: {pending.length}</Text>
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={async () => {
            const res = await processPendingActivities();
            if (res.ok === false && res.error === 'no_session') {
              setMessage('Inicia sesión para sincronizar tus actividades');
              return;
            }
            const suffix = res.error ? ` (info: ${res.error})` : '';
            setMessage(`Procesadas: ${res.processed}, Pendientes: ${res.pending}${suffix}`);
            setPending(getPendingActivities());
          }}>
          <Text style={styles.ctaButtonText}>Sincronizar ahora</Text>
        </TouchableOpacity>
        {message ? <Text style={styles.feedback}>{message}</Text> : null}
      </View>
    </View>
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
  content: {
    padding: 16,
    gap: 12,
  },
  info: {
    fontSize: 16,
    color: '#1f2937',
  },
  ctaButton: {
    backgroundColor: '#16a34a',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  ctaButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  feedback: {
    marginTop: 12,
    fontSize: 14,
    color: '#1f2937',
    textAlign: 'center',
  },
});
