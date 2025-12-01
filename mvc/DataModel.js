export const USUARIOS = [
  { id: 1, puntos_totales: 0, streak: 0, last_recycle_at: null }
];

export const PUNTOS_RECICLAJE = [
  { id: 1, latitud: -11.9632, longitud: -77.0500, tipo_residuo: 'plastico', codigo_qr: 'QR_PLASTICO', nombre: 'Plástico - UCV Los Olivos' },
  { id: 2, latitud: -11.9640, longitud: -77.0510, tipo_residuo: 'papel', codigo_qr: 'QR_PAPEL', nombre: 'Papel - UCV Los Olivos' },
  { id: 3, latitud: -11.9645, longitud: -77.0496, tipo_residuo: 'vidrio', codigo_qr: 'QR_VIDRIO', nombre: 'Vidrio - UCV Los Olivos' }
];

export function getUsuarioById(id) {
  return USUARIOS.find(u => u.id === id) || null;
}

export function findPointByQr(qr) {
  return PUNTOS_RECICLAJE.find(p => p.codigo_qr === qr) || null;
}

export const ACTIVIDADES = [];
export const BENEFICIOS = [
  { id: 1, nombre: 'Descuento en cafetería', costo: 50 },
  { id: 2, nombre: 'Entrada a evento UCV', costo: 100 },
  { id: 3, nombre: 'Merch UCV ecológico', costo: 150 },
];

export function addActividad({ usuarioId, puntos, detalle, tipo }) {
  const actividad = {
    id: ACTIVIDADES.length + 1,
    usuarioId,
    puntos,
    detalle,
    tipo,
    timestamp: Date.now(),
  };
  ACTIVIDADES.unshift(actividad);
  return actividad;
}

export function getActividadesByUsuario(usuarioId) {
  return ACTIVIDADES.filter(a => a.usuarioId === usuarioId);
}

export function __resetDataForTests() {
  ACTIVIDADES.splice(0, ACTIVIDADES.length);
  for (const u of USUARIOS) {
    u.puntos_totales = 0;
    u.streak = 0;
    u.last_recycle_at = null;
  }
}

export function addPuntoReciclaje(punto) {
  const id = (PUNTOS_RECICLAJE[PUNTOS_RECICLAJE.length - 1]?.id || 0) + 1;
  const record = { id, ...punto };
  PUNTOS_RECICLAJE.push(record);
  return record;
}

export function updatePuntoReciclaje(id, changes) {
  const idx = PUNTOS_RECICLAJE.findIndex(p => p.id === id);
  if (idx === -1) return null;
  PUNTOS_RECICLAJE[idx] = { ...PUNTOS_RECICLAJE[idx], ...changes };
  return PUNTOS_RECICLAJE[idx];
}

export function removePuntoReciclaje(id) {
  const idx = PUNTOS_RECICLAJE.findIndex(p => p.id === id);
  if (idx === -1) return false;
  PUNTOS_RECICLAJE.splice(idx, 1);
  return true;
}

export function getBeneficios() {
  return BENEFICIOS;
}

export function getBadgesForUsuario(usuarioId) {
  const u = getUsuarioById(usuarioId);
  const pts = u?.puntos_totales || 0;
  const badges = [];
  if (pts >= 50) badges.push({ id: 'badge-bronce', nombre: 'Bronce', color: '#cd7f32' });
  if (pts >= 100) badges.push({ id: 'badge-plata', nombre: 'Plata', color: '#c0c0c0' });
  if (pts >= 200) badges.push({ id: 'badge-oro', nombre: 'Oro', color: '#ffd700' });
  return badges;
}
