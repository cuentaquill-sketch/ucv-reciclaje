import { useEffect, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { signIn, getSession, onAuthStateChange } from '@/mvc/Auth'

export default function LoginScreen() {
  const router = useRouter()
  const [email, setEmail] = useState('tester@ucv.edu')
  const [password, setPassword] = useState('UcV!Reciclaje2024')
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    (async () => {
      const s = await getSession()
      if (s) router.replace('/(tabs)')
      setReady(true)
    })()
    const unsub = onAuthStateChange((s) => {
      if (s) router.replace('/(tabs)')
    })
    return () => { unsub() }
  }, [])

  if (!ready) return <View style={styles.container}><ActivityIndicator size="large" color="#16a34a" /></View>

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Iniciar Sesión</Text>
        <Text style={styles.subtitle}>UCV Reciclaje Inteligente</Text>
        <TextInput
          style={styles.input}
          placeholder="Correo institucional"
          autoCapitalize="none"
          keyboardType="email-address"
          accessibilityLabel="Ingresar correo"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          secureTextEntry
          accessibilityLabel="Ingresar contraseña"
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity
          style={styles.ctaButton}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Botón para iniciar sesión"
          onPress={async () => {
            setLoading(true)
            const res = await signIn(email.trim(), password)
            setLoading(false)
            if (!res.ok) {
              Alert.alert('Acceso', res.error || 'No se pudo iniciar sesión')
            }
          }}>
          <Text style={styles.ctaButtonText}>{loading ? 'Ingresando...' : 'Ingresar'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', padding: 20 },
  title: { fontSize: 24, fontWeight: '600', color: '#1f2937' },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12, marginBottom: 10 },
  ctaButton: { backgroundColor: '#16a34a', paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  ctaButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
})
