export function registrarAccionReciclaje(idUsuario, qrCodeLeido) {
  const punto = findPointByQr(qrCodeLeido);
  const usuario = getUsuarioById(idUsuario);
  if (!usuario) {
    return { ok: false, error: 'usuario no existe' };
  }
  const tipoInferido = classifyQr(qrCodeLeido);
  usuario.puntos_totales += 10;
  const detalle = punto ? `Reciclaje en ${punto.nombre}` : `Reciclaje (${tipoInferido})`;
  const tipo = punto ? punto.tipo_residuo : tipoInferido;
  addActividad({ usuarioId: idUsuario, puntos: 10, detalle, tipo });
  listeners.forEach(cb => { try { cb({ ...usuario }); } catch {} });
  activityListeners.forEach(cb => { try { cb(getActividadesByUsuario(idUsuario)); } catch {} });
  return { ok: true, puntosAsignados: 10, usuario, punto, qr: qrCodeLeido };
}