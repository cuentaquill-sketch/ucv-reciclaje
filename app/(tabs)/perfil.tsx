import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useEffect, useState } from 'react';
import { getUsuario, subscribeToUserUpdates, getCatalogoBeneficios, canjearBeneficio, getBadges } from '@/mvc/Controller';
import { signOut } from '@/mvc/Auth';
import { useRouter } from 'expo-router';
import { Trophy, Award, TrendingUp } from 'lucide-react-native';

export default function PerfilScreen() {
  const [puntos, setPuntos] = useState(getUsuario(1)?.puntos_totales ?? 0);
  const [beneficios] = useState<any[]>(getCatalogoBeneficios());
  const [badges, setBadges] = useState<any[]>(getBadges(1));
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const unsub = subscribeToUserUpdates((u: any) => { setPuntos(u.puntos_totales); setBadges(getBadges(1)); });
    return () => {
      unsub();
    };
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>U</Text>
        </View>
        <Text style={styles.userName}>Usuario</Text>
        <Text style={styles.userLevel}>Nivel: Principiante</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Trophy size={32} color="#16a34a" />
          <Text style={styles.statValue}>{puntos}</Text>
          <Text style={styles.statLabel}>Puntos</Text>
        </View>
        <View style={styles.statCard}>
          <Award size={32} color="#f59e0b" />
          <Text style={styles.statValue}>{badges.length}</Text>
          <Text style={styles.statLabel}>Insignias</Text>
        </View>
        <View style={styles.statCard}>
          <TrendingUp size={32} color="#3b82f6" />
          <Text style={styles.statValue}>15 reciclajes</Text>
          <Text style={styles.statLabel}>Historial</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insignias</Text>
        <View style={styles.card}>
          {badges.length === 0 ? (
            <Text style={styles.cardText}>Aún no has obtenido insignias</Text>
          ) : (
            badges.map((b: any) => (
              <View key={b.id} style={{ padding: 8 }}>
                <Text style={{ color: '#1f2937' }}>{b.nombre}</Text>
              </View>
            ))
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Historial de Actividades</Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Tu historial de reciclaje aparecerá aquí
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.ctaButton} onPress={() => setModalOpen(true)}>
          <Text style={styles.ctaButtonText}>Canjear Beneficios</Text>
        </TouchableOpacity>
        {message ? <Text style={{ textAlign: 'center', marginTop: 8, color: '#1f2937' }}>{message}</Text> : null}
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: '#ef4444' }]}
          onPress={async () => {
            const res = await signOut();
            if (res && res.ok) {
              router.replace('/login');
            } else {
              setMessage('No se pudo cerrar sesión');
            }
          }}>
          <Text style={styles.ctaButtonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modalOpen} animationType="slide" transparent onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Catálogo de Beneficios</Text>
            {beneficios.map((b: any) => (
              <View key={b.id} style={styles.modalItem}>
                <Text style={styles.modalItemText}>{b.nombre} — {b.costo} pts</Text>
                <TouchableOpacity
                  style={[styles.ctaButton, { paddingVertical: 8 } ]}
                  onPress={() => {
                    const res: any = canjearBeneficio(1, b.id);
                    if (res && res.ok) {
                      setMessage(`Canje realizado: ${b.nombre}`);
                      setModalOpen(false);
                    } else {
                      setMessage(res?.error === 'puntos_insuficientes' ? 'Puntos insuficientes' : 'No se pudo canjear');
                    }
                  }}>
                  <Text style={styles.ctaButtonText}>Canjear</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={[styles.ctaButton, { backgroundColor: '#6b7280' }]} onPress={() => setModalOpen(false)}>
              <Text style={styles.ctaButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#ffffff',
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  userLevel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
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
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  modalItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalItemText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
  },
});
