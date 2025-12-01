<div align="center">

<img src="../assets/images/icon.png" alt="UCV RECICLAJE" width="120" />

### UCV RECICLAJE — Resultados y Gráficos
Reporte ejecutivo con evidencias visuales de uso y puntos

</div>

## Resumen
- Fuente de datos: Supabase (`usuarios`, `actividades`) para el usuario del reporte.
- Objetivo: Sustentar la funcionalidad con métricas visuales.

## Actividades por Material
**Antes (local, sin sincronizar)**
![Actividades por material (antes)](./charts/antes_actividades_por_material.svg)

**Después (sincronizado en Supabase)**
![Actividades por material (después)](./charts/despues_actividades_por_material.svg)

## Puntos por Día (Últimos 7)
**Antes (local)**
![Puntos por día (antes)](./charts/antes_puntos_por_dia.svg)

**Después (Supabase)**
![Puntos por día (después)](./charts/despues_puntos_por_dia.svg)

## Total de Puntos
- Total acumulado del usuario: ver panel inferior del gráfico o sumarización en perfiles.

## Cómo actualizar este reporte
1. Ejecuta el exportador de estadísticas:
   - En la terminal, define las credenciales y correo del reporte:
   - `EXPO_PUBLIC_SUPABASE_URL=<url>`
   - `SUPABASE_SERVICE_ROLE_KEY=<service_role_key>`
   - `REPORT_EMAIL=<correo>`
   - Comando: `node scripts/export-stats.mjs`
2. Genera el PDF:
   - `npx md-to-pdf docs/Resultados_UCV_Reciclaje.md > docs/Resultados_UCV_Reciclaje.pdf`

## Métricas sugeridas
- Actividades por material (barras): adopción por tipo.
- Puntos por día (línea): evolución semanal del compromiso.
- Total de puntos: impacto acumulado por usuario.

## Comparativa Antes / Después (sugerida)
- Antes: sin sincronización y puntos locales; baja evidencia de cloud.
- Después: sincronización con RLS; actividades y puntos visibles en Supabase.
- Indicadores: incremento en barras por material y tendencia positiva en la línea semanal.


## KPIs del Periodo
- Usuario del reporte: tester@ucv.edu
- Total de actividades: 0
- Material más reciclado: N/A
- Puntos en los últimos 7 días: 0
- Promedio diario (7 días): 0


## KPIs del Periodo
- Usuario del reporte: tester@ucv.edu
- Total de actividades: 0
- Material más reciclado: N/A
- Puntos en los últimos 7 días: 0
- Promedio diario (7 días): 0


## KPIs del Periodo
- Usuario del reporte: tester@ucv.edu
- Total de actividades: 0
- Material más reciclado: plastico
- Puntos en los últimos 7 días: 0
- Promedio diario (7 días): 0
