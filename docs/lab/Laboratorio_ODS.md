# Laboratorio de Calidad — UCV Reciclaje Inteligente

## ODS Seleccionado
- ODS 12: Producción y Consumo Responsables (gestión de residuos y reciclaje).

## Módulo Trabajado
- `mvc/Controller.js` — lógica de registro de reciclaje, puntos y actividad.

## Fase 1 — Análisis de Código
- Olores de código (5)
  - Método largo en `registrarAccionReciclaje` (varias responsabilidades).
  - Magic numbers (ventana anti‑fraude no parametrizada en la versión inicial).
  - Falta de modularización (persistencia y notificaciones dentro del mismo método).
  - Acoplamiento con persistencia externa (Supabase) sin capa de repositorio.
  - Nombres con poca intención en partes del flujo (act, u) en la versión inicial.
- Métricas
  - Complejidad ciclomática: 6 (condiciones de usuario, rate limit, punto inferido, supabase).
  - Profundidad de anidamiento: 2–3 niveles.
  - Líneas por método: ~25–35 antes; ~20–24 después de refactor.
- Registro del diagnóstico
  - Código original (fragmento): ver `docs/lab/code_before/Controller.before.js`.
  - Problema: método con múltiples responsabilidades y valores mágicos.
  - Impacto: menor mantenibilidad y testabilidad; riesgos de errores.
  - Contexto ODS: confiabilidad del registro de reciclaje para métricas institucionales.

## Fase 2 — Refactorización Aplicada
- Técnicas y evidencia
  - Extract Method: `classifyQr`, `checkRateLimit`, `makeActivity`, `persistSupabase`, `notifyUserUpdate`, `notifyActivityUpdate`.
  - Replace Magic Numbers with Constants: `ANTI_FRAUDE_WINDOW_MS`.
  - Rename Variable: uso de nombres con intención (`detalle`, `tipoInferido`).
  - Improve Cohesion — Reduce Coupling: separar notificación y persistencia del cálculo de puntos.
  - Apply SRP: `registrarAccionReciclaje` coordina; helpers ejecutan tareas específicas.
- Antes/Después
  - Antes: `docs/lab/code_before/Controller.before.js`.
  - Después: `docs/lab/code_after/Controller.after.js`.
- Beneficio
  - Menor complejidad, mayor claridad y pruebas más simples; facilita migración a BD real.

## Fase 3 — Validación y Pruebas Post‑Refactor
- Pruebas ejecutadas
  - Registro válido: PASSED.
  - Usuario inválido: PASSED.
  - Anti‑fraude backend (<3s): PASSED.
  - Actualización Perfil: PASSED.
  - Usabilidad filtro: PASSED.
- Comparación antes/después
  - Antes: sin rate limit en backend; riesgo de duplicación de puntos.
  - Después: `rate_limit` con `retry_after_ms` y feedback en cliente.
- Mejora de indicadores
  - Menor complejidad y anidamiento, reducción de líneas por método, mayor organización.
- Conclusiones
  - La refactorización mejora la calidad y confiabilidad del registro de reciclaje, soporte de métricas ODS 12.

## Entregables
- Carpeta de código antes/después: `docs/lab/code_before/`, `docs/lab/code_after/`.
- Informe PDF: se exportará este documento.