import { Expo } from 'expo-server-sdk'
import { createClient } from '@supabase/supabase-js'

const expo = new Expo()
const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
const supabase = createClient(url, key)

async function main() {
  const { data: tokens } = await supabase.from('push_tokens').select('token')
  const messages = (tokens || []).map(t => ({ to: t.token, sound: 'default', title: 'Campaña UCV', body: 'Participa en el reto de reciclaje semanal' }))
  const chunks = expo.chunkPushNotifications(messages)
  for (const chunk of chunks) {
    await expo.sendPushNotificationsAsync(chunk)
  }
  console.log('Push enviado a', messages.length, 'dispositivos')
}

main().catch(err => { console.error(err?.message || err) })

