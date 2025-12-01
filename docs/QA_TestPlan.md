# Plan de Pruebas

## Alcance
- Unitarias/Integración: `registrarAccionReciclaje`, suscripciones y clasificación de QR.
- Funcionalidad: Escaneo (RF3), Mapa y filtros (RF1/RF2), Perfil y puntos (RF4/RF5).
- Usabilidad (RNF1): legibilidad, contraste, accesibilidad táctil, claridad de acciones.

## Entorno
- Android 13/14, iOS 17, Web (placeholder mapa).
- Backend simulado (DataModel) y Supabase opcional.

## Criterios de salida
- ≥ 95% PASSED, 0 críticos, respuesta ≤ 3s.

## Resultados (simulados)
- Registro válido: PASSED
- Usuario inválido: PASSED
- Anti‑fraude backend (<3s): PASSED
- Actualización de Perfil: PASSED
- Usabilidad filtro: PASSED

## Defect Log
- D‑001: Backend permitía doble registro <3s (corregido con rate_limit).