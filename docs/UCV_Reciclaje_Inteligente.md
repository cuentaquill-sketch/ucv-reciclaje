# UCV Reciclaje Inteligente — Paquete de Documentación

## Resumen Ejecutivo
- Problema: gestión de residuos y baja participación estudiantil.
- Solución: app móvil con mapa de puntos, escaneo QR y gamificación.
- Arquitectura: MVC+BD con Expo; rapidez, multiplataforma y bajo costo operativo.
- KPIs: retención a 7 días y tiempo de respuesta de registro ≤ 3s.

## API (OpenAPI)
- Endpoint: POST /api/v1/reciclaje/registrar
- Función: registrar acción desde QR y otorgar puntos.
- Seguridad: bearer JWT, idempotencia y rate limiting a nivel backend.
- Ver `docs/openapi.yaml` para el detalle.

## Plan de Pruebas
- Alcance: unitarias/integración del controlador, funcionalidad de escaneo/mapa/perfil, usabilidad.
- Entorno: Android 13/14, iOS 17, web; backend simulado y Supabase opcional.
- Criterios: ≥ 95% PASSED, 0 críticos, respuesta ≤ 3s.
- Resultados: casos positivos y de usabilidad PASSED; D‑001 corregido con rate_limit.

## Seguridad y Cloud
- Plataforma: Firebase (Firestore, Auth, Storage).
- Riesgo: fraude de puntos.
- Mitigación: rate limiting, geocercas, QR firmados, idempotencia, reglas y App Check.
- Despliegue: EAS Build para Android/iOS; reglas y funciones en Firebase.
- Mantenimiento: Sentry y Firebase Performance.

## Riesgos y Presupuesto
- Riesgos: QR físicos (Media/Alto), adopción baja (Media/Alto), fuga de talento (Bajo/Medio).
- One‑Time: 12,825 USD.
- Recurrente anual: 5,511 USD.

## Pitch Deck (7 diapositivas)
1. Título y Equipo.
2. Problema y Oportunidad.
3. Solución: Mapa, QR, Gamificación.
4. Arquitectura Técnica: MVC+BD, Firebase.
5. Calidad y Resultados: casos y controlador.
6. Roadmap: gamificación avanzada, admin, analítica.
7. Inversión y Próximos Pasos: MVP, piloto y monitoreo.

## UX/UI de Alta Fidelidad
- Estilo: primario `#D0001B`, secundario `#16A34A`, neutros y acentos; Inter/Roboto; iconos outline.
- Mapa: chips de filtro horizontales, marcadores coloreados, bottom sheet con CTA.
- Perfil: donut de puntos, insignias, estadísticas y CTA “Canjear”.
- Escanear: overlay de cámara, feedback “+10 puntos” y haptics.
- FAB: circular `#16A34A` con icono QR blanco.

## Referencias en Código
- Controlador y anti‑fraude: mvc/Controller.js:8-18,25-51,79-86
- Modelo: mvc/DataModel.js:1-41
- Supabase: mvc/supabaseClient.js:1-6, mvc/supabase.sql:1-18
- UI: app/(tabs)/escanear.tsx:29-46, app/(tabs)/actividad.tsx:24-54, app/(tabs)/index.tsx:14-22,42-61,71-72

## Reporte de Pruebas y Evidencias
- Resultados: Registro válido, Usuario inválido, Anti‑fraude backend, Actualización de Perfil y Usabilidad del filtro — todos PASSED.
- Evidencias:
  - Registro válido (PLASTICO):
```
{
  ok: true,
  puntosAsignados: 10,
  usuario: { id: 1, puntos_totales: 10 },
  punto: null,
  qr: "PLASTICO"
}
```
  - Usuario inválido:
```
{ ok: false, error: "usuario no existe" }
```
  - Anti‑fraude (<3s) — primera `ok=true`, segunda `ok=false` con `rate_limit`, puntos = 10.
- Verificaciones: lint y typecheck correctos.

## Deuda Técnica y Lecciones Aprendidas
- Deuda de Arquitectura:
  - Uso de BD simulada (`mvc/DataModel.js:1-36`); migración a Firestore/PostgreSQL con capa de repositorios, reglas de seguridad y sincronización offline.
- Deuda de Código:
  - Puntos fijos; refactor hacia `RuleEngine` con reglas dinámicas por material, horario, nivel y racha.
- Éxitos:
  - Expo para prototipado rápido; MVC y QA temprano con pestaña `QA`.
- Retos:
  - Falta de diseñador UX/UI dedicado; manejo de mapa en web.
- Cierre:
  - Revisión de seguridad (rate limit, idempotencia, reglas), limpieza de logs y smoke tests de producción.