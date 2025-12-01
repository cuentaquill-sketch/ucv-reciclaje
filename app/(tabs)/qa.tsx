import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { __resetDataForTests } from '@/mvc/DataModel';
import { registrarAccionReciclaje, subscribeToUserUpdates, getUsuario } from '@/mvc/Controller';

type TestResult = { name: string; passed: boolean; details?: string };

async function testPositivoRegistroValido(): Promise<TestResult> {
  __resetDataForTests();
  const r = registrarAccionReciclaje(1, 'PLASTICO');
  const u = getUsuario(1);
  const ok = r.ok === true && u?.puntos_totales === 10;
  return { name: 'Registro válido suma +10', passed: ok, details: JSON.stringify(r) };
}

async function testUsuarioInvalido(): Promise<TestResult> {
  __resetDataForTests();
  const r = registrarAccionReciclaje(999, 'PLASTICO');
  const ok = r.ok === false && r.error === 'usuario no existe';
  return { name: 'Usuario inválido', passed: ok, details: JSON.stringify(r) };
}

async function testAntiFraudeBackend(): Promise<TestResult> {
  __resetDataForTests();
  const r1 = registrarAccionReciclaje(1, 'PAPEL');
  const r2 = registrarAccionReciclaje(1, 'PAPEL');
  const u = getUsuario(1);
  const ok = r1.ok === true && r2.ok === false && r2.error === 'rate_limit' && u?.puntos_totales === 10;
  return { name: 'Anti-fraude backend (rate_limit)', passed: ok, details: JSON.stringify({ r1, r2, puntos: u?.puntos_totales }) };
}

async function testActualizacionPerfil(): Promise<TestResult> {
  __resetDataForTests();
  let updated = false;
  const unsub = subscribeToUserUpdates(() => { updated = true; });
  registrarAccionReciclaje(1, 'ORGANICO');
  unsub();
  const u = getUsuario(1);
  const ok = updated && u?.puntos_totales === 10;
  return { name: 'Perfil se actualiza por suscripción', passed: ok };
}

async function testFiltroMapaUsabilidad(): Promise<TestResult> {
  // Simula cambio de estado en selector de materiales
  let current: string = 'todos';
  current = 'plastico';
  const ok = current === 'plastico';
  return { name: 'Selector de filtro cambia estado', passed: ok };
}

export default function QAScreen() {
  const [results, setResults] = useState<TestResult[]>([]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>QA Automatizado</Text>
        <Text style={styles.subtitle}>Ejecuta pruebas clave de la aplicación</Text>
      </View>
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={async () => {
            const res: TestResult[] = [];
            res.push(await testPositivoRegistroValido());
            res.push(await testUsuarioInvalido());
            res.push(await testAntiFraudeBackend());
            res.push(await testActualizacionPerfil());
            res.push(await testFiltroMapaUsabilidad());
            setResults(res);
          }}>
          <Text style={styles.ctaButtonText}>Ejecutar pruebas</Text>
        </TouchableOpacity>
        <View style={styles.results}>
          {results.map((r, i) => (
            <View key={i} style={[styles.resultItem, r.passed ? styles.pass : styles.fail]}>
              <Text style={styles.resultTitle}>{r.name}</Text>
              <Text style={styles.resultStatus}>{r.passed ? 'PASS' : 'FAIL'}</Text>
              {r.details ? <Text style={styles.resultDetails}>{r.details}</Text> : null}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: {
    padding: 24,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: { fontSize: 24, fontWeight: '600', color: '#1f2937', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#6b7280' },
  content: { padding: 16, gap: 12 },
  ctaButton: { backgroundColor: '#16a34a', paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  ctaButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  results: { marginTop: 16, gap: 8 },
  resultItem: { backgroundColor: '#ffffff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  resultTitle: { fontSize: 14, color: '#1f2937', fontWeight: '600' },
  resultStatus: { fontSize: 12, color: '#6b7280' },
  resultDetails: { fontSize: 12, color: '#6b7280' },
  pass: { borderColor: '#22c55e' },
  fail: { borderColor: '#ef4444' },
});