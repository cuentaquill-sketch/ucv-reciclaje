# GUÍA DE LABORATORIO N° 07 — Desarrollo Guiado por Pruebas (TDD)

## Información
- Escuela Profesional de Ingeniería de Sistemas
- Curso: Calidad de Software
- Tema: TDD aplicado al aplicativo “UCV RECICLAJE” (Expo/React Native, MVC)
- Herramientas: Node.js + Jest 29
- Duración estimada: 2 horas

## Objetivos de aprendizaje
- Comprender y aplicar el ciclo RED–GREEN–REFACTOR (TDD).
- Configurar y usar Jest para pruebas automatizadas.
- Desarrollar incrementos funcionales basados en pruebas sobre el módulo `mvc/Controller.js`.
- Analizar el impacto de la refactorización en calidad (complejidad, mantenibilidad).

## Contexto del sistema (UCV RECICLAJE)
El sistema registra acciones de reciclaje mediante QR, aplica anti‑fraude, mantiene historial de actividades, calcula puntos e insignias, y permite canje de beneficios.

- Datos principales: `USUARIOS`, `PUNTOS_RECICLAJE`, `ACTIVIDADES`.
- Funciones clave: `registrarAccionReciclaje`, `getActividades`, `canjearBeneficio`, `checkRateLimit`.

## Preparación del entorno
1. Asegurar Node.js LTS instalado.
2. Instalar Jest localmente:
   - `npm i -D jest @types/jest babel-jest`
3. Configurar script en `package.json`:
   - `"test": "jest --runInBand"`
4. (Opcional) Cobertura:
   - `"test:cov": "jest --coverage"`

## Ciclo TDD (RED → GREEN → REFACTOR)
- RED: escribir una prueba que falle (no hay código o es insuficiente).
- GREEN: implementar el mínimo código que haga pasar la prueba.
- REFACTOR: mejorar el diseño manteniendo las pruebas en verde.

## Incrementos funcionales (UCV RECICLAJE)
### Incremento 1 — Registro de reciclaje
Prueba que falla (archivo sugerido `tests/controller.registro.test.js`):
```
import { registrarAccionReciclaje, getUsuario, getActividades } from '../mvc/Controller';
import { __resetDataForTests } from '../mvc/DataModel';

test('debe registrar reciclaje y sumar puntos', () => {
  __resetDataForTests();
  const res = registrarAccionReciclaje(1, 'PLASTICO');
  expect(res.ok).toBe(true);
  const u = getUsuario(1);
  expect(u.puntos_totales).toBeGreaterThanOrEqual(10);
  const acts = getActividades(1);
  expect(acts.length).toBe(1);
});
```
Código mínimo que hace pasar la prueba: ya implementado en `mvc/Controller.js:8-51` y `mvc/DataModel.js:1-41`. Ejecuta: `npm test`.

Refactorización: extraer helpers (`notifyUserUpdate`, `makeActivity`, `persistSupabase`) y asegurar SRP.

### Incremento 2 — Anti‑fraude (rate limit)
Prueba que falla (`tests/controller.antifraude.test.js`):
```
import { registrarAccionReciclaje } from '../mvc/Controller';
import { __resetDataForTests } from '../mvc/DataModel';

test('rechaza doble escaneo < ventana anti‑fraude', () => {
  __resetDataForTests();
  const a = registrarAccionReciclaje(1, 'PAPEL');
  expect(a.ok).toBe(true);
  const b = registrarAccionReciclaje(1, 'PAPEL');
  expect(b.ok).toBe(false);
  expect(b.error).toBe('rate_limit');
});
```
Código que pasa: `checkRateLimit` y `ANTI_FRAUDE_WINDOW_MS` en `mvc/Controller.js:87-112`.

Refactorización: parametrizar ventana vía `EXPO_PUBLIC_RATE_LIMIT_MS` y aislar regla de reintento.

### Incremento 3 — Canje de beneficios
Prueba que falla (`tests/controller.canje.test.js`):
```
import { registrarAccionReciclaje, canjearBeneficio, getUsuario } from '../mvc/Controller';
import { __resetDataForTests } from '../mvc/DataModel';

test('canje exitoso cuando hay puntos suficientes', () => {
  __resetDataForTests();
  registrarAccionReciclaje(1, 'PLASTICO'); // +10 puntos
  const res = canjearBeneficio(1, 1); // beneficio costo 50
  expect(res.ok).toBe(false); // aún no alcanza
  // sumar más escaneos
  for (let i = 0; i < 5; i++) registrarAccionReciclaje(1, 'PLASTICO');
  const ok = canjearBeneficio(1, 1);
  expect(ok.ok).toBe(true);
  const u = getUsuario(1);
  expect(u.puntos_totales).toBeGreaterThanOrEqual(0);
});
```
Código que pasa: `getCatalogoBeneficios`, `canjearBeneficio` en `mvc/Controller.js:113-135` y beneficios en `mvc/DataModel.js`.

Refactorización: funciones con intención (`generarMensaje`, límites configurables) y verificación de saldos.

### Incremento 4 — Historial de actividades
Prueba que falla (`tests/controller.historial.test.js`):
```
import { registrarAccionReciclaje, getActividades } from '../mvc/Controller';
import { __resetDataForTests } from '../mvc/DataModel';

test('debe registrar historial de actividades', () => {
  __resetDataForTests();
  registrarAccionReciclaje(1, 'PLASTICO');
  registrarAccionReciclaje(1, 'PAPEL');
  const acts = getActividades(1);
  expect(acts.length).toBeGreaterThanOrEqual(1);
  expect(acts[0]).toHaveProperty('detalle');
});
```
Código que pasa: `addActividad` y `getActividadesByUsuario` (`mvc/DataModel.js:...`).

## Ejecución de pruebas
1. `npm test` — ejecutar todos los archivos en `tests/`.
2. Verificar que todas las pruebas pasen; corregir si alguna falla.

## Cobertura (Jest)
- Ejecutar: `npm run test:cov`.
- Registrar: Line Coverage, Branch Coverage, por archivo.
- Resultados esperados (orientativo):
  - `mvc/Controller.js`: 80–95% line, 70–90% branches según escenarios.
  - `mvc/DataModel.js`: ≥90% line (capa simple en memoria).

## Entregables
| Entregable | Descripción | Evidencia |
|---|---|---|
| Incremento 1 | Pruebas y registro de reciclaje | Captura de pruebas pasando |
| Incremento 2 | Pruebas y anti‑fraude | Captura ejecución Jest |
| Incremento 3 | Pruebas y canje | Consola con resultados |
| Incremento 4 | Historial de actividades | Evidencia de lista |
| Cobertura | Reporte Jest | `coverage/` generado |

## Conclusiones y recomendaciones
- Aplicar TDD reduce defectos (duplicados, inconsistencias de saldo) y mejora mantenibilidad.
- Añadir más pruebas para escenarios de error (usuario inválido, `rate_limit`, fallos de persistencia/remoto).
- Consolidar helpers y parametrizaciones para reglas y ventanas de anti‑fraude.
