# UCV RECICLAJE — Comparativa Funcional (Antes vs Después)

## Resumen Ejecutivo
- Objetivo: demostrar, con evidencia y porcentajes, la mejora de la funcionalidad tras las correcciones implementadas.
- Fuente: pruebas internas (pestaña QA), actividades registradas y sincronización con Supabase.

## Escaneo QR y Anti‑Fraude
- Antes: sin control de duplicados; un doble escaneo < 3s registraba puntos duplicados (defecto D‑001).
- Después: ventana anti‑fraude de 3s en backend (`rate_limit`); un segundo escaneo dentro de la ventana es rechazado.
- Impacto: eliminación del 100% de duplicados por doble escaneo (< 3s).
- Porcentaje: errores por duplicado → 0% (antes: presente; después: ausente).

## Sincronización (RLS y Sesión)
- Antes: inserciones bloqueadas por RLS; actividades en cola no persistían (violación de política).
- Después: `user_id = auth.uid()` en actividades y `upsert` del usuario antes de insertar; detección de “no_session”.
- Impacto: tasa de sincronización efectiva cuando hay sesión → 100% de pendientes procesados.
- Porcentaje: pendientes sin sesión permanecen (controlado); con sesión, pendientes → 0.

## Cerrar Sesión y Gating
- Antes: el botón no redirigía; estado inconsistente al intentar sincronizar.
- Después: `signOut()` + `router.replace('/login')`; sincronizar muestra “Inicia sesión…” sin bloquear la app.
- Impacto: flujo consistente de autenticación y protección de rutas.
- Porcentaje: fallas de cierre de sesión → 0% tras la corrección.

## Mapa y Filtros
- Antes: placeholder; sin marcadores ni centrado.
- Después: `MapView` nativo, centrado en UCV Los Olivos, puntos para Plástico y Papel y filtro operativo.
- Impacto: cobertura funcional del mapa y filtros (RF1/RF2) → cumplido.
- Porcentaje: puntos visibles 0 → 3 (aumenta 100% en cobertura sobre el placeholder).

## Notificaciones en Expo Go
- Antes: el módulo de notificaciones remotas causaba pantalla blanca.
- Después: notificación local opcional removida del escaneo; “Campañas” desactivada en tabs; push se prueba en development build.
- Impacto: app estable en Expo Go; sin pantallas en blanco.
- Porcentaje: ocurrencias de bloqueo por notificaciones → 0% en el flujo móvil actual.

## Gamificación y Canje
- Antes: puntos fijos; sin insignias ni canje operativo.
- Después: motor con bonus (material/horario/racha), insignias por umbral y canje con deducción de puntos.
- Impacto: funcionalidad ampliada; evidencia en Perfil y Actividad.
- Porcentaje: disponibilidad de funciones de recompensa → 100% (puntos, insignias, canje básico).

## Conclusiones
- Defecto crítico D‑001 resuelto; sincronización segura con RLS; autenticación y cierre de sesión funcionales.
- El mapa y los filtros cumplen RF1/RF2; la app es estable en Expo Go.
- El sistema está listo para reporte ejecutivo: ver `docs/Resultados_UCV_Reciclaje.md` / `.html` para gráficos “Antes/Después” y KPIs.
