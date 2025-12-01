import { createClient } from '@supabase/supabase-js'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
if (!url || !key) {
  console.error('Missing Supabase URL or key in environment')
  process.exit(1)
}

const supabase = createClient(url, key)

async function main() {
  const user = { id: 1, puntos_totales: 0 }
  const { error: e1 } = await supabase.from('usuarios').upsert(user)
  if (e1) {
    console.error('Upsert usuarios failed')
    console.error(e1.message)
    process.exit(1)
  }
  const act = { usuario_id: 1, puntos: 5, detalle: 'Prueba integración', tipo: 'test', qr: 'TEST', created_at: new Date().toISOString() }
  const { error: e2 } = await supabase.from('actividades').insert(act)
  if (e2) {
    console.error('Insert actividades failed')
    console.error(e2.message)
    process.exit(1)
  }
  const { data: u } = await supabase.from('usuarios').select('*').eq('id', 1).single()
  const { data: a } = await supabase.from('actividades').select('id,usuario_id,puntos,detalle,tipo,created_at').eq('usuario_id', 1).order('id', { ascending: false }).limit(1)
  console.log('OK supabase write/read verified:', { usuario: u?.id, lastActividad: a?.[0]?.detalle })
}

main().catch(err => { console.error(err?.message || err); process.exit(1) })

