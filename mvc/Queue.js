import { supabase } from './supabaseClient';
import { getUsuarioById } from './DataModel';

const pending = [];

export function queueActivity(activity) {
  pending.unshift(activity);
}

export function getPendingActivities() {
  return [...pending];
}

export async function processPendingActivities() {
  if (!supabase) {
    return { ok: false, processed: 0, pending: pending.length, error: 'sin_conexion_supabase' };
  }
  let processed = 0;
  const copy = [...pending];
  let lastError = '';
  let uid = null;
  try {
    const { data } = await supabase.auth.getUser();
    uid = data?.user?.id || null;
  } catch {}
  if (!uid) {
    return { ok: false, processed: 0, pending: pending.length, error: 'no_session' };
  }
  for (const act of copy) {
    try {
      const usuario = getUsuarioById(act.usuario_id);
      if (usuario) {
        const { error: eUser } = await supabase
          .from('usuarios')
          .upsert({ id: usuario.id, puntos_totales: usuario.puntos_totales, user_id: uid });
        if (eUser) { lastError = eUser.message || lastError; }
      }
      const payload = uid ? { ...act, user_id: uid } : act;
      const { error } = await supabase.from('actividades').insert(payload);
      if (!error) {
        processed++;
        const idx = pending.indexOf(act);
        if (idx !== -1) pending.splice(idx, 1);
      } else {
        lastError = error.message || 'error_desconocido';
      }
    } catch (e) {
      lastError = e?.message || 'error_desconocido';
    }
  }
  return { ok: true, processed, pending: pending.length, error: lastError };
}
