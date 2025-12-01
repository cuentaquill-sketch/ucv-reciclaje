import { USUARIOS, PUNTOS_RECICLAJE, getUsuarioById, findPointByQr, addActividad, getActividadesByUsuario } from '../../mvc/DataModel';
import { supabase } from '../../mvc/supabaseClient';
import { queueActivity } from '../../mvc/Queue';

const listeners = new Set();
const activityListeners = new Set();
const lastScanByUserQr = new Map();
const ANTI_FRAUDE_WINDOW_MS = 3000;

export function registrarAccionReciclaje(idUsuario, qrCodeLeido) {
  const punto = findPointByQr(qrCodeLeido);
  const usuario = getUsuarioById(idUsuario);
  if (!usuario) {
    return { ok: false, error: 'usuario no existe' };
  }
  const key = `${idUsuario}:${String(qrCodeLeido)}`;
  const now = Date.now();
  const rl = checkRateLimit(key, now);
  if (!rl.ok) {
    return { ok: false, error: 'rate_limit', retry_after_ms: rl.retry_after_ms };
  }
  const tipoInferido = classifyQr(qrCodeLeido);
  usuario.puntos_totales += 10;
  const detalle = punto ? `Reciclaje en ${punto.nombre}` : `Reciclaje (${tipoInferido})`;
  const tipo = punto ? punto.tipo_residuo : tipoInferido;
  addActividad({ usuarioId: idUsuario, puntos: 10, detalle, tipo });
  notifyUserUpdate(usuario);
  notifyActivityUpdate(idUsuario);
  const act = makeActivity(idUsuario, 10, detalle, tipo, qrCodeLeido);
  persistSupabase(usuario, act);
  return { ok: true, puntosAsignados: 10, usuario, punto, qr: qrCodeLeido };
}

export function subscribeToUserUpdates(callback) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

export function getUsuario(id) { return getUsuarioById(id); }
export function getPuntosReciclaje() { return PUNTOS_RECICLAJE; }
export function subscribeToActivityUpdates(callback) {
  activityListeners.add(callback);
  return () => { activityListeners.delete(callback); };
}
export function getActividades(usuarioId) { return getActividadesByUsuario(usuarioId); }

function classifyQr(qr) {
  const s = String(qr).toLowerCase();
  if (/(plastic|plastico|pet)/.test(s)) return 'plastico';
  if (/(paper|papel|carton|cartón)/.test(s)) return 'papel';
  if (/(organico|orgánico|compost)/.test(s)) return 'organico';
  if (/(glass|vidrio)/.test(s)) return 'vidrio';
  return 'generico';
}

function checkRateLimit(key, now) {
  const last = lastScanByUserQr.get(key) || 0;
  const diff = now - last;
  if (diff < ANTI_FRAUDE_WINDOW_MS) {
    return { ok: false, retry_after_ms: ANTI_FRAUDE_WINDOW_MS - diff };
  }
  lastScanByUserQr.set(key, now);
  return { ok: true };
}

function notifyUserUpdate(usuario) {
  listeners.forEach(cb => { try { cb({ ...usuario }); } catch {} });
}

function notifyActivityUpdate(idUsuario) {
  activityListeners.forEach(cb => { try { cb(getActividadesByUsuario(idUsuario)); } catch {} });
}

function makeActivity(usuarioId, puntos, detalle, tipo, qr) {
  return { usuario_id: usuarioId, puntos, detalle, tipo, qr, created_at: new Date().toISOString() };
}

function persistSupabase(usuario, act) {
  if (supabase) {
    const u = { id: usuario.id, puntos_totales: usuario.puntos_totales };
    supabase.from('usuarios').upsert(u).catch(() => {});
    supabase.from('actividades').insert(act).catch(() => { queueActivity(act); });
  } else {
    queueActivity(act);
  }
}