import { USUARIOS, PUNTOS_RECICLAJE, getUsuarioById, findPointByQr, addActividad, getActividadesByUsuario, addPuntoReciclaje, updatePuntoReciclaje, removePuntoReciclaje, getBeneficios, getBadgesForUsuario } from './DataModel';
import { supabase } from './supabaseClient';
import { queueActivity } from './Queue';

const listeners = new Set();
const activityListeners = new Set();
const lastScanByUserQr = new Map();
const ANTI_FRAUDE_WINDOW_MS = Number(process.env.EXPO_PUBLIC_RATE_LIMIT_MS || 3000);

/**
 * Registra una acción de reciclaje para un usuario.
 * @param {number} idUsuario - ID del usuario
 * @param {string} qrCodeLeido - Contenido del QR escaneado
 * @returns {{ok:boolean, error?:string, retry_after_ms?:number, puntosAsignados?:number, usuario?:any, punto?:any, qr?:string}}
 */
export function registrarAccionReciclaje(idUsuario, qrCodeLeido) {
  if (!validateInput({ idUsuario, qrCodeLeido })) {
    return { ok: false, error: 'payload_invalido' };
  }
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
  updateStreak(usuario);
  const puntosGanados = computePoints({ usuario, tipoInferido, punto });
  usuario.puntos_totales += puntosGanados;
  const detalle = punto ? `Reciclaje en ${punto.nombre}` : `Reciclaje (${tipoInferido})`;
  const tipo = punto ? punto.tipo_residuo : tipoInferido;
  addActividad({ usuarioId: idUsuario, puntos: puntosGanados, detalle, tipo });
  notifyUserUpdate(usuario);
  notifyActivityUpdate(idUsuario);
  const act = makeActivity(idUsuario, puntosGanados, detalle, tipo, qrCodeLeido);
  persistSupabase(usuario, act);
  return { ok: true, puntosAsignados: puntosGanados, usuario, punto, qr: qrCodeLeido };
}

export function subscribeToUserUpdates(callback) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function getUsuario(id) {
  return getUsuarioById(id);
}

export function getPuntosReciclaje() {
  return PUNTOS_RECICLAJE;
}

export function subscribeToActivityUpdates(callback) {
  activityListeners.add(callback);
  return () => {
    activityListeners.delete(callback);
  };
}

export function getActividades(usuarioId) {
  return getActividadesByUsuario(usuarioId);
}

export function getStats(usuarioId) {
  const acts = getActividadesByUsuario(usuarioId);
  const tipoCounts = acts.reduce((acc, a) => {
    acc[a.tipo] = (acc[a.tipo] || 0) + 1;
    return acc;
  }, /** @type {Record<string, number>} */ ({}));
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return { key, label: `${d.getDate()}/${d.getMonth() + 1}`, total: 0 };
  });
  for (const a of acts) {
    const dayKey = new Date(a.timestamp).toISOString().slice(0, 10);
    const target = days.find(d => d.key === dayKey);
    if (target) target.total += a.puntos;
  }
  const usuario = getUsuarioById(usuarioId);
  return { tipoCounts, days, totalPuntos: usuario?.puntos_totales || 0 };
}

/**
 * Clasifica el tipo de residuo según el contenido del QR.
 * @param {string} qr
 * @returns {string}
 */
function classifyQr(qr) {
  const s = String(qr).toLowerCase();
  if (/(plastic|plastico|pet)/.test(s)) return 'plastico';
  if (/(paper|papel|carton|cartón)/.test(s)) return 'papel';
  if (/(organico|orgánico|compost)/.test(s)) return 'organico';
  if (/(glass|vidrio)/.test(s)) return 'vidrio';
  return 'generico';
}

/**
 * Valida ventana anti-fraude por combinación usuario+qr.
 * @param {string} key
 * @param {number} now
 * @returns {{ok:boolean, retry_after_ms?:number}}
 */
function checkRateLimit(key, now) {
  const last = lastScanByUserQr.get(key) || 0;
  const diff = now - last;
  if (diff < ANTI_FRAUDE_WINDOW_MS) {
    return { ok: false, retry_after_ms: ANTI_FRAUDE_WINDOW_MS - diff };
  }
  lastScanByUserQr.set(key, now);
  return { ok: true };
}

/**
 * Notifica suscriptores de cambios en el usuario.
 * @param {any} usuario
 */
function notifyUserUpdate(usuario) {
  listeners.forEach(cb => {
    try { cb({ ...usuario }); } catch {}
  });
}

/**
 * Notifica suscriptores de cambios en actividades del usuario.
 * @param {number} idUsuario
 */
function notifyActivityUpdate(idUsuario) {
  activityListeners.forEach(cb => {
    try { cb(getActividadesByUsuario(idUsuario)); } catch {}
  });
}

/**
 * Construye payload de actividad.
 */
function makeActivity(usuarioId, puntos, detalle, tipo, qr) {
  return {
    usuario_id: usuarioId,
    puntos,
    detalle,
    tipo,
    qr,
    created_at: new Date().toISOString(),
  };
}

/**
 * Persiste usuario y actividad en Supabase (si configurado).
 */
async function persistSupabase(usuario, act) {
  if (!supabase) { queueActivity(act); return; }
  try {
    const { data } = await supabase.auth.getUser();
    const uid = data?.user?.id;
    const email = data?.user?.email;
    const u = { id: usuario.id, puntos_totales: usuario.puntos_totales, user_id: uid, email };
    const actRow = { ...act, user_id: uid };
    const { error: e1 } = await supabase.from('usuarios').upsert(u);
    if (e1) {/* ignore */}
    const { error: e2 } = await supabase.from('actividades').insert(actRow);
    if (e2) { queueActivity(actRow); }
  } catch {
    queueActivity(act);
  }
}

function computePoints({ usuario, tipoInferido, punto }) {
  const base = 10;
  const hour = new Date().getHours();
  let bonus = 0;
  if (tipoInferido === 'organico') bonus += 5;
  if (tipoInferido === 'papel') bonus += 2;
  if (hour >= 18) bonus += 3;
  if (usuario.streak >= 3) bonus += 5;
  return base + bonus;
}

function updateStreak(usuario) {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  if (!usuario.last_recycle_at) {
    usuario.streak = 1;
    usuario.last_recycle_at = now;
    return;
  }
  const diff = now - usuario.last_recycle_at;
  if (diff <= oneDay * 2) {
    usuario.streak = Math.min((usuario.streak || 0) + 1, 7);
  } else {
    usuario.streak = 1;
  }
  usuario.last_recycle_at = now;
}

/** Admin: agrega punto de reciclaje */
export function adminAddPunto(punto) {
  if (!punto || !punto.latitud || !punto.longitud || !punto.tipo_residuo || !punto.codigo_qr || !punto.nombre) {
    return { ok: false, error: 'payload_invalido' };
  }
  const r = addPuntoReciclaje(punto);
  return { ok: true, punto: r };
}

/** Admin: actualiza punto */
export function adminUpdatePunto(id, changes) {
  const r = updatePuntoReciclaje(id, changes || {});
  if (!r) return { ok: false, error: 'no_encontrado' };
  return { ok: true, punto: r };
}

/** Admin: elimina punto */
export function adminRemovePunto(id) {
  const r = removePuntoReciclaje(id);
  if (!r) return { ok: false, error: 'no_encontrado' };
  return { ok: true };
}

/** Valida payload de registro */
function validateInput({ idUsuario, qrCodeLeido }) {
  if (typeof idUsuario !== 'number') return false;
  const s = String(qrCodeLeido || '').trim();
  if (!s || s.length > 256) return false;
  return true;
}

export function getCatalogoBeneficios() {
  return getBeneficios();
}

export function getBadges(usuarioId) {
  return getBadgesForUsuario(usuarioId);
}

export function canjearBeneficio(idUsuario, beneficioId) {
  const usuario = getUsuarioById(idUsuario);
  if (!usuario) return { ok: false, error: 'usuario_no_existe' };
  const beneficio = getBeneficios().find(b => b.id === beneficioId);
  if (!beneficio) return { ok: false, error: 'beneficio_no_existe' };
  if (usuario.puntos_totales < beneficio.costo) return { ok: false, error: 'puntos_insuficientes' };
  usuario.puntos_totales -= beneficio.costo;
  addActividad({ usuarioId: idUsuario, puntos: -beneficio.costo, detalle: `Canje: ${beneficio.nombre}`, tipo: 'canje' });
  notifyUserUpdate(usuario);
  notifyActivityUpdate(idUsuario);
  const act = makeActivity(idUsuario, -beneficio.costo, `Canje: ${beneficio.nombre}`, 'canje', `BENEFICIO_${beneficio.id}`);
  persistSupabase(usuario, act);
  return { ok: true, usuario, beneficio };
}
