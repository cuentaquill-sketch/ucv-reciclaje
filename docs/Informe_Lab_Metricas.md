# Informe Técnico — Métricas Estáticas (UCV RECICLAJE)

## Repositorio
- Proyecto analizado: UCV RECICLAJE (Expo/React Native)
- Ramas/archivos clave: app/, mvc/

## Herramientas aplicadas
- Script interno de análisis estático (Node.js) para LOC, comentarios, funciones y complejidad.
- Recomendación: SonarCloud/ESLint para análisis extendido.

## Métricas generales
- Líneas de código (LOC): 1853
- Líneas de comentarios: 14
- Número de funciones: 129
- Top 3 por LOC:
  - C:\Users\Kevin I5\Pictures\project\mvc\Controller.js — 257 LOC
  - C:\Users\Kevin I5\Pictures\project\app\(tabs)\perfil.tsx — 253 LOC
  - C:\Users\Kevin I5\Pictures\project\app\(tabs)\index.tsx — 238 LOC

## Complejidad ciclomática
- Método evaluado: registrarAccionReciclaje (mvc/Controller.js)
- Complejidad (Conteo de decisiones + 1): 6
- Grafo de flujo (nodos/aristas): N=30, E=29
- Fórmula: V(G) = E - N + 2 = 1
- Interpretación: ≤ 10, mantenibilidad adecuada

## Grafo (resumen de nodos)
- START
- STMT_0
- IF_1
- RET_2
- STMT_3
- STMT_4
- STMT_5
- IF_6
- RET_7
- STMT_8
- STMT_9
- STMT_10
- STMT_11
- IF_12
- RET_13
- STMT_14
- STMT_15
- STMT_16
- STMT_17
- STMT_18

## Conclusiones y recomendaciones
- Código con mantenibilidad aceptable en el método central.
- Sugerencias: extracción de métodos (SRP), reducir anidamiento y aislar persistencia.

## Roles y tareas
- Analista de repositorio: selección y documentación del proyecto.
- Analista de métricas: extracción de LOC/comentarios/funciones.
- Evaluador de complejidad: grafo y V(G).
- Documentador: consolidación de resultados y plan de mejora.
