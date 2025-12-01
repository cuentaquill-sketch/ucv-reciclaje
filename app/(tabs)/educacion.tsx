import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Recycle, Lightbulb, Info } from 'lucide-react-native';

export default function EducacionScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Recycle size={48} color="#16a34a" />
        <Text style={styles.title}>Educación Ambiental</Text>
        <Text style={styles.subtitle}>
          Aprende sobre reciclaje y cómo ayudar al medio ambiente
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Lightbulb size={24} color="#f59e0b" />
          <Text style={styles.sectionTitle}>Consejos de Reciclaje</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Aquí encontrarás consejos útiles sobre cómo reciclar correctamente diferentes materiales
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Info size={24} color="#3b82f6" />
          <Text style={styles.sectionTitle}>Guía de Materiales</Text>
        </View>
        <View style={styles.materialsList}>
          <View style={styles.materialItem}>
            <View style={[styles.materialDot, { backgroundColor: '#3b82f6' }]} />
            <Text style={styles.materialText}>Plástico</Text>
          </View>
          <View style={styles.materialItem}>
            <View style={[styles.materialDot, { backgroundColor: '#f59e0b' }]} />
            <Text style={styles.materialText}>Papel</Text>
          </View>
          
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Artículos Recientes</Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Contenido educativo y noticias sobre reciclaje aparecerán aquí
          </Text>
        </View>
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
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 12,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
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
    lineHeight: 20,
  },
  materialsList: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 12,
  },
  materialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  materialDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  materialText: {
    fontSize: 16,
    color: '#1f2937',
  },
});
