# GUÍA DE LABORATORIO – Cobertura de Código (Manual y con SonarQube)

## Información
- Escuela Profesional de Ingeniería de Sistemas
- Curso: Calidad de Software
- Tema: Cobertura de Código en aplicaciones Java MVC con Base de Datos
- Duración: 1 sesión (90–120 min)

## Objetivo del laboratorio
Aplicar métricas de cobertura y calidad sobre un proyecto existente, calculando cobertura manual y automática (SonarQube), interpretando resultados y proponiendo mejoras.

## Consigna de trabajo
- Seleccionar un repositorio público en GitHub (web o móvil) en un lenguaje conocido (Java, JavaScript, Python, Kotlin, Dart, etc.).
- Clonar el repositorio y revisar su estructura.
- Aplicar herramientas de análisis estático gratuitas.
- Calcular cobertura manual en un módulo y cobertura automática con SonarQube.
- Elaborar informe técnico grupal con resultados y conclusiones.

## Herramientas sugeridas
- Web (Frontend): ESLint, SonarCloud, CodeClimate
- Web (Backend): SonarQube, PMD, Pylint, Radon
- Móvil Android: Android Lint, SonarLint, CKJM
- Flutter (Dart): Dart Code Metrics, SonarCloud, `flutter analyze`
- General (C/C++): Cppcheck, Clang Static Analyzer, Lizard
- Sugerencia: SonarCloud (https://sonarcloud.io) para repos GitHub con métricas, duplicación y complejidad.

## Asignación de roles y tareas
| Estudiante | Rol | Tareas |
|---|---|---|
| 1 | Analista de repositorio | Seleccionar proyecto, documentar propósito, arquitectura y lenguaje; identificar módulos principales |
| 2 | Analista de métricas estáticas | Aplicar herramientas; reportar LOC, comentarios, funciones, clases, acoplamiento/cohesión |
| 3 | Evaluador de complejidad ciclomática | Elaborar grafo de flujo de un método; calcular V(G) e interpretar |
| 4 | Documentador | Consolidar resultados, conclusiones y recomendaciones; redactar informe |

## Instrucciones de desarrollo
1. Seleccionar el repositorio (≥5 módulos/clases, README mínimo). Registrar URL en el informe.
2. Analizar el código fuente y registrar métricas clave:
   - Líneas de código (LOC)
   - Densidad de comentarios
   - Complejidad ciclomática
   - Clases/métodos con mayor complejidad
   - Porcentaje de duplicación
3. Aplicar la métrica de complejidad ciclomática:
   - Seleccionar una función/clase compleja (vista/control/modelo)
   - Elaborar grafo de flujo: Nodos (decisiones/instrucciones) y Aristas (flujos)
   - Fórmula: `V(G) = E - N + 2`
4. Interpretar resultados:
   - ≤ 10: buena mantenibilidad; > 10: refactorización recomendada
   - Proponer estrategias de mejora
5. Elaborar el informe:
   - Portada del grupo y curso
   - Descripción del repositorio y herramientas
   - Resultados de análisis
   - Grafo de flujo y cálculo de complejidad
   - Conclusiones y recomendaciones

## Ejemplo de cálculo manual de cobertura (Java MVC + Stored Procedure)
Caso de uso: Registro de Usuario en arquitectura Modelo–Control–Vista.

### Código Java (simplificado y numerado)
Modelo — `UsuarioModelo.java`
```
01 Connection conn = ConexionSingleton.getInstance().getConexion();
02 CallableStatement cs = conn.prepareCall("{call sp_registrar_usuario(?,?)}");
03 cs.setString(1, nombre);
04 cs.setString(2, correo);
05 int filas = cs.executeUpdate();
06 return filas > 0;
```
Control — `UsuarioControl.java`
```
01 public String procesarRegistro(String nombre, String correo) {
02   if(nombre.isEmpty() || correo.isEmpty()) {
03     return "Datos incompletos";
04   } else {
05     boolean ok = modelo.registrarUsuario(nombre, correo);
06     return ok ? "Registrado" : "Error";
07   }
08 }
```
Vista — `RegistroVista.java`
```
01 String r1 = control.procesarRegistro("", "");
02 String r2 = control.procesarRegistro("Ana", "a@");
```

### Ejecuciones (pruebas)
- Caso 1: (`""`, `""`) → activa rama “Datos incompletos”.
- Caso 2: (`"Ana"`, `"a@"`) → activa rama de registro y ejecuta modelo.

### Cálculo manual de cobertura
Paquete: `vista`
- Líneas ejecutables: 01–02
- Líneas ejecutadas: 01–02
- Line Coverage = 100%

Paquete: `control`
- Caso 1: líneas 01, 02, 03
- Caso 2: líneas 01, 02, 04, 05, 06
- Total ejecutadas: 6 de 8
- Line Coverage = `6/8 × 100 = 75%`
- Branch Coverage: if TRUE y if FALSE ejecutadas → 100%

Paquete: `modelo`
- Segunda prueba ejecuta 01–06
- Line Coverage = 100%

### Resumen global (manual)
| Paquete | Line Coverage | Branch Coverage | Observación |
|---|---|---|---|
| vista | 100% | – | Solo pruebas |
| control | 75% | 100% | No cubre excepciones |
| modelo | 100% | – | Camino único |

## Medición automática con SonarQube
Pasos:
1. Configurar SonarQube (community edition) local
2. Añadir `sonar-project.properties` al proyecto
3. Ejecutar análisis: `sonar-scanner`
4. Registrar métricas:
   - Line Coverage
   - Condition Coverage
   - Branch Coverage
   - Coverage por archivo/paquete
   - Technical Debt

Resultados esperados (generales):
| Paquete | Line Coverage SonarQube | Branch Coverage SonarQube |
|---|---|---|
| vista | 100% | N/A |
| control | 60–75% | 100% |
| modelo | 85–100% | N/A |

Notas:
- SonarQube puede disminuir cobertura por manejo de excepciones sin pruebas, statements no detectados manualmente o bloques internos del compilador.

## Comparación Manual vs Automática
| Paquete | Manual | Automática (SonarQube) | Diferencia | Causa probable |
|---|---|---|---|---|
| vista | 100% | 100% | Igual | Código simple |
| control | 75% | 60–75% | Pequeña | Statement vs Line Coverage |
| modelo | 100% | 85–100% | Variable | Sonar detecta más bloques |

## Conclusiones esperadas
1. La cobertura manual es literal (líneas ejecutadas); la automática considera sentencias y ramas invisibles.
2. El paquete `control` es crítico por la lógica de decisión; requiere más pruebas unitarias.
3. Se deben cubrir escenarios faltantes (errores de BD, excepciones, entradas inválidas adicionales).

## Aspectos a evaluar
- Participación en el laboratorio (30%)
- Calidad del análisis de métricas (30%)
- Calidad de mejoras realizadas (30%)
- Informe escrito (10%)
