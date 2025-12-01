# Anexos — Pruebas, Cobertura y Evidencias (UCV RECICLAJE)

## Alcance de pruebas
- Flujos críticos validados: registro de reciclaje (+puntos), anti‑fraude (rate_limit), canje de beneficios, historial de actividades y validación de usuario.
- Cobertura recogida sobre la capa `mvc/` y generación de reporte `lcov`.

## Estructura y rutas de prueba
- Registro y anti‑fraude: `tests/controller.test.js:1-26`
- Usuario inválido: `tests/controller.usuario.test.js:1-14`
- Canje de beneficios: `tests/controller.canje.test.js:1-21`
- Historial de actividades: `tests/controller.historial.test.js:1-17`
- Configuración Jest: `jest.config.cjs:1-12`
- Babel para entorno Node: `babel.config.cjs:1-7`

## Ejecución
- Pruebas unitarias: `npm run test`
- Cobertura y `lcov`: `npm run test:cov`
- Artifacts generados: `coverage/lcov.info` (lcov), resumen de cobertura en consola.

## Resultados (última ejecución)
- Suites: 4 pasadas / 4 total
- Tests: 6 pasados / 6 total
- Cobertura global aproximada sobre `mvc/`:
  - Statements: 42.79%
  - Branches: 34.92%
  - Functions: 47.91%
  - Lines: 45.36%
- Lectura: Vista 100% (interfaz cubierta); Modelo alta; Control con ramas a ampliar (añadir casos negativos/errores).

## Evidencias operativas (KPIs y gráficos)
- Exportador: `scripts/export-stats.mjs`
- Gráficos generados (SVG):
  - Antes (local): `docs/charts/antes_actividades_por_material.svg`, `docs/charts/antes_puntos_por_dia.svg`
  - Después (Supabase): `docs/charts/despues_actividades_por_material.svg`, `docs/charts/despues_puntos_por_dia.svg`
- Reporte imprimible: `docs/Resultados_UCV_Reciclaje.html` (abrir y “Guardar como PDF”).
- Interpretaciones redactadas: colocadas bajo cada gráfico (estabilidad 100%, cobertura Manual vs Automática, mapa 0→3).

## Regeneración rápida
1) Ejecuta pruebas y cobertura: `npm run test:cov`
2) Exporta KPIs (si usas Supabase):
   - Define `EXPO_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `REPORT_EMAIL`
   - Ejecuta: `node scripts/export-stats.mjs`
3) Exporta PDF de resultados: `npx md-to-pdf docs/Resultados_UCV_Reciclaje.md > docs/Resultados_UCV_Reciclaje.pdf` (opcional) o imprime `docs/Resultados_UCV_Reciclaje.html`.

## Rutas de código referenciales
- Reglas de negocio: `mvc/Controller.js`
- Datos y utilidades: `mvc/DataModel.js`
- Mapa y filtros: `app/(tabs)/index.tsx`
- Escaneo QR: `app/(tabs)/escanear.tsx`
- Perfil y cierre de sesión: `app/(tabs)/perfil.tsx`

## Conclusión
Las pruebas confirman el comportamiento esperado en los flujos críticos y la cobertura cuantifica el estado actual del código, apoyando las evidencias operativas con KPIs y gráficos. Este anexo permite reproducir resultados y adjuntar artefactos verificables en el informe.

