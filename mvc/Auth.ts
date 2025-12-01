import { supabase } from './supabaseClient'

export async function getSession() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session || null
}

export function onAuthStateChange(callback: (session: any) => void) {
  if (!supabase) return () => {}
  const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
    try { callback(session) } catch {}
  })
  return () => { sub.subscription.unsubscribe() }
}

export async function signIn(email: string, password: string) {
  if (!supabase) return { ok: false, error: 'no_supabase' }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { ok: false, error: error.message }
  return { ok: true, session: data.session }
}

export async function signOut() {
  if (!supabase) return { ok: false, error: 'no_supabase' }
  const { error } = await supabase.auth.signOut()
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

