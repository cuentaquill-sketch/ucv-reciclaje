import fs from 'fs'
import path from 'path'

const roots = ['app', 'mvc']
const exts = new Set(['.js', '.ts', '.tsx'])

function listFiles(dir) {
  let out = []
  try { for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e)
    const st = fs.statSync(p)
    if (st.isDirectory()) out = out.concat(listFiles(p))
    else if (exts.has(path.extname(p))) out.push(p)
  } } catch {}
  return out
}

function analyzeFile(fp) {
  const txt = fs.readFileSync(fp, 'utf8')
  const lines = txt.split(/\r?\n/)
  const loc = lines.length
  const commentLines = lines.filter(l => l.trim().startsWith('//') || /\/\*/.test(l)).length
  const functions = (txt.match(/\bfunction\b/g) || []).length + (txt.match(/=>/g) || []).length
  return { file: fp, loc, commentLines, functions }
}

function getFunctionBody(txt, signature) {
  const idx = txt.indexOf(signature)
  if (idx === -1) return ''
  let i = txt.indexOf('{', idx)
  if (i === -1) return ''
  let depth = 0
  let body = ''
  for (; i < txt.length; i++) {
    const ch = txt[i]
    body += ch
    if (ch === '{') depth++
    else if (ch === '}') { depth--; if (depth === 0) break }
  }
  return body
}

function cyclomatic(body) {
  const decisions = (body.match(/\b(if|for|while|case|catch)\b/g) || []).length
    + (body.match(/\&\&|\|\|/g) || []).length
    + (body.match(/\?/g) || []).length
  return Math.max(1, decisions + 1)
}

function flowGraph(body) {
  const nodes = []
  const edges = []
  const lines = body.split(/\r?\n/)
  let lastNode = 'START'
  nodes.push(lastNode)
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim()
    if (/^if\b/.test(l)) { const n = `IF_${i}`; nodes.push(n); edges.push([lastNode, n]); lastNode = n }
    else if (/^else\b/.test(l)) { const n = `ELSE_${i}`; nodes.push(n); edges.push([lastNode, n]); lastNode = n }
    else if (/^for\b|^while\b/.test(l)) { const n = `LOOP_${i}`; nodes.push(n); edges.push([lastNode, n]); lastNode = n }
    else if (/^return\b/.test(l)) { const n = `RET_${i}`; nodes.push(n); edges.push([lastNode, n]); lastNode = n }
    else if (l) { const n = `STMT_${i}`; nodes.push(n); edges.push([lastNode, n]); lastNode = n }
  }
  nodes.push('END'); edges.push([lastNode, 'END'])
  return { nodes, edges }
}

function main() {
  const files = roots.flatMap(r => listFiles(path.join(process.cwd(), r)))
  const analyses = files.map(analyzeFile)
  const totalLoc = analyses.reduce((s,a)=>s+a.loc,0)
  const totalComments = analyses.reduce((s,a)=>s+a.commentLines,0)
  const totalFunctions = analyses.reduce((s,a)=>s+a.functions,0)
  const topByLoc = analyses.slice().sort((a,b)=>b.loc-a.loc).slice(0,3)
  const ctrlPath = path.join(process.cwd(), 'mvc', 'Controller.js')
  const ctrlTxt = fs.readFileSync(ctrlPath, 'utf8')
  const bodyReg = getFunctionBody(ctrlTxt, 'export function registrarAccionReciclaje')
  const cyc = cyclomatic(bodyReg)
  const fg = flowGraph(bodyReg)
  const E = fg.edges.length
  const N = fg.nodes.length
  const VG = E - N + 2

  const md = `# Informe Técnico — Métricas Estáticas (UCV RECICLAJE)\n\n`+
`## Repositorio\n- Proyecto analizado: UCV RECICLAJE (Expo/React Native)\n- Ramas/archivos clave: app/, mvc/\n\n`+
`## Herramientas aplicadas\n- Script interno de análisis estático (Node.js) para LOC, comentarios, funciones y complejidad.\n- Recomendación: SonarCloud/ESLint para análisis extendido.\n\n`+
`## Métricas generales\n- Líneas de código (LOC): ${totalLoc}\n- Líneas de comentarios: ${totalComments}\n- Número de funciones: ${totalFunctions}\n- Top 3 por LOC:\n${topByLoc.map(a=>`  - ${a.file} — ${a.loc} LOC`).join('\n')}\n\n`+
`## Complejidad ciclomática\n- Método evaluado: registrarAccionReciclaje (mvc/Controller.js)\n- Complejidad (Conteo de decisiones + 1): ${cyc}\n- Grafo de flujo (nodos/aristas): N=${N}, E=${E}\n- Fórmula: V(G) = E - N + 2 = ${VG}\n- Interpretación: ${cyc <= 10 ? '≤ 10, mantenibilidad adecuada' : '> 10, requiere refactorización'}\n\n`+
`## Grafo (resumen de nodos)\n${fg.nodes.slice(0,20).map(n=>`- ${n}`).join('\n')}\n\n`+
`## Conclusiones y recomendaciones\n- Código con mantenibilidad ${cyc <= 10 ? 'aceptable' : 'mejorable'} en el método central.\n- Sugerencias: extracción de métodos (SRP), reducir anidamiento y aislar persistencia.\n\n`+
`## Roles y tareas\n- Analista de repositorio: selección y documentación del proyecto.\n- Analista de métricas: extracción de LOC/comentarios/funciones.\n- Evaluador de complejidad: grafo y V(G).\n- Documentador: consolidación de resultados y plan de mejora.\n`

  const outMd = path.join(process.cwd(), 'docs', 'Informe_Lab_Metricas.md')
  fs.writeFileSync(outMd, md, 'utf8')
  console.log('Informe escrito en', outMd)
}

main()

