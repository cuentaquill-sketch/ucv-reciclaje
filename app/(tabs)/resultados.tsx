import { useMemo } from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { getStats } from '@/mvc/Controller'
import Svg, { Rect, Line, Text as SvgText, Polyline } from 'react-native-svg'

export default function ResultadosScreen() {
  const stats = useMemo(() => getStats(1), [])
  const tipos = Object.keys(stats.tipoCounts)
  const maxBar = Math.max(1, ...tipos.map(t => stats.tipoCounts[t]))

  const maxLine = Math.max(1, ...stats.days.map(d => d.total))
  const points = stats.days.map((d, i) => {
    const x = 20 + i * (300 / (stats.days.length - 1))
    const y = 140 - (d.total / maxLine) * 120
    return `${x},${y}`
  }).join(' ')

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Resultados</Text>
        <Text style={styles.subtitle}>Gráficos para sustentar la funcionalidad</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actividades por material</Text>
        <View style={styles.card}>
          <Svg width={340} height={180}>
            <Line x1={20} y1={160} x2={320} y2={160} stroke="#9ca3af" strokeWidth={1} />
            {tipos.map((t, i) => {
              const h = (stats.tipoCounts[t] / maxBar) * 120
              const x = 40 + i * 60
              return (
                <>
                  <Rect key={`bar-${t}`} x={x} y={160 - h} width={40} height={h} fill="#16a34a" rx={6} />
                  <SvgText key={`label-${t}`} x={x + 20} y={175} fontSize={10} fill="#374151" textAnchor="middle">{t}</SvgText>
                  <SvgText key={`val-${t}`} x={x + 20} y={150 - h} fontSize={10} fill="#111827" textAnchor="middle">{stats.tipoCounts[t]}</SvgText>
                </>
              )
            })}
          </Svg>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Puntos por día (últimos 7)</Text>
        <View style={styles.card}>
          <Svg width={340} height={180}>
            <Line x1={20} y1={160} x2={320} y2={160} stroke="#9ca3af" strokeWidth={1} />
            <Line x1={20} y1={40} x2={20} y2={160} stroke="#9ca3af" strokeWidth={1} />
            <Polyline points={points} fill="none" stroke="#3b82f6" strokeWidth={2} />
            {stats.days.map((d, i) => (
              <SvgText key={`d-${i}`} x={20 + i * (300 / (stats.days.length - 1))} y={175} fontSize={10} fill="#374151" textAnchor="middle">{d.label}</SvgText>
            ))}
          </Svg>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.card}>
          <Text style={styles.summary}>Total de puntos: {stats.totalPuntos}</Text>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { padding: 24, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  title: { fontSize: 24, fontWeight: '600', color: '#1f2937' },
  subtitle: { fontSize: 14, color: '#6b7280' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1f2937', marginBottom: 12 },
  card: { backgroundColor: '#ffffff', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  summary: { fontSize: 16, fontWeight: '600', color: '#1f2937', textAlign: 'center' },
})

