import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
if (!url || !key) {
  console.error('Missing Supabase URL or key in environment')
  process.exit(1)
}
const supabase = createClient(url, key)

const targetEmail = process.env.REPORT_EMAIL || 'tester@ucv.edu'
const outDir = path.join(process.cwd(), 'docs', 'charts')
fs.mkdirSync(outDir, { recursive: true })

function svgHeader(w, h) { return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` }
function svgFooter() { return '</svg>' }
function text(x, y, s, fill='#374151', anchor='start') { return `<text x="${x}" y="${y}" font-size="12" fill="${fill}" text-anchor="${anchor}">${s}</text>` }
function rect(x, y, w, h, fill='#16a34a') { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" />` }
function line(x1,y1,x2,y2,stroke='#9ca3af') { return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1" />` }
function polyline(points, stroke='#3b82f6') { return `<polyline points="${points}" fill="none" stroke="${stroke}" stroke-width="2" />` }

async function main() {
  // BEFORE: local activities (pre-sincronización)
  let actsBefore = []
  try {
    const dmUrl = pathToFileURL(path.join(process.cwd(), 'mvc', 'DataModel.js')).href
    const dm = await import(dmUrl)
    actsBefore = (dm.ACTIVIDADES || []).map(a => ({ tipo: a.tipo, puntos: a.puntos, created_at: new Date(a.timestamp).toISOString() }))
  } catch {}

  // AFTER: supabase activities (post-sincronización)
  const { data: users, error: eUsers } = await supabase.from('usuarios').select('id, user_id, email').eq('email', targetEmail).limit(1)
  if (eUsers) { console.error('Error fetching usuarios:', eUsers.message) }
  const user = users?.[0]
  const uid = user?.user_id
  let actsAfter = []
  if (uid) {
    const { data: actividades, error: eActs } = await supabase.from('actividades').select('tipo, puntos, created_at').eq('user_id', uid).order('created_at', { ascending: true })
    if (eActs) { console.error('Error fetching actividades:', eActs.message) }
    actsAfter = actividades || []
  }
  // helper to build aggregates
  function buildTipoCounts(acts) {
    const m = {}
    for (const a of acts) { m[a.tipo] = (m[a.tipo] || 0) + 1 }
    // Normaliza a materiales clave (Plástico, Papel)
    const keys = ['plastico','papel']
    const out = {}
    keys.forEach(k => { out[k] = m[k] || 0 })
    return out
  }
  function buildDays(acts) {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      const key = d.toISOString().slice(0,10)
      return { key, label: `${d.getDate()}/${d.getMonth()+1}`, total: 0 }
    })
    for (const a of acts) {
      const dayKey = String(a.created_at).slice(0,10)
      const found = days.find(d => d.key === dayKey)
      if (found) found.total += a.puntos || 0
    }
    return days
  }

  // BEFORE charts
  {
    const tipoCounts = buildTipoCounts(actsBefore)
    const tipos = Object.keys(tipoCounts)
    const maxBar = Math.max(1, ...tipos.map(t => tipoCounts[t]))
    const w = 480, h = 240
    let svg = svgHeader(w,h)
    svg += line(40, h-40, w-40, h-40)
    tipos.forEach((t,i)=>{
      let barH = (tipoCounts[t] / maxBar) * 160
      if (barH === 0) barH = 4
      const x = 80 + i * 80
      svg += rect(x, h-40-barH, 48, barH, '#ef4444')
      svg += text(x+24, h-20, t, '#374151', 'middle')
      svg += text(x+24, h-50-barH, String(tipoCounts[t]), '#111827', 'middle')
    })
    const total = tipos.reduce((s,t)=>s + (tipoCounts[t]||0), 0)
    if (total === 0) { svg += text(w/2, h/2, 'Sin datos', '#6b7280', 'middle') }
    svg += svgFooter()
    fs.writeFileSync(path.join(outDir, 'antes_actividades_por_material.svg'), svg, 'utf8')
  }
  {
    const days = buildDays(actsBefore)
    const w = 480, h = 240
    const maxLine = Math.max(1, ...days.map(d=>d.total))
    const pts = days.map((d,i)=>{
      const x = 40 + i * ((w-80)/(days.length-1))
      const y = h-40 - (d.total/maxLine)*160
      return `${x},${y}`
    }).join(' ')
    let svg = svgHeader(w,h)
    svg += line(40, h-40, w-40, h-40)
    svg += line(40, 40, 40, h-40)
    svg += polyline(pts, '#ef4444')
    days.forEach((d,i)=>{
      const x = 40 + i * ((w-80)/(days.length-1))
      svg += text(x, h-20, d.label, '#374151', 'middle')
    })
    svg += svgFooter()
    fs.writeFileSync(path.join(outDir, 'antes_puntos_por_dia.svg'), svg, 'utf8')
  }

  // AFTER charts
  const tipoCounts = buildTipoCounts(actsAfter)
  const tipos = Object.keys(tipoCounts)
  const maxBar = Math.max(1, ...tipos.map(t => tipoCounts[t]))
  // bar chart svg
  {
    const w = 480, h = 240
    let svg = svgHeader(w,h)
    svg += line(40, h-40, w-40, h-40)
    tipos.forEach((t,i)=>{
      let barH = (tipoCounts[t] / maxBar) * 160
      if (barH === 0) barH = 4
      const x = 80 + i * 80
      svg += rect(x, h-40-barH, 48, barH, '#16a34a')
      svg += text(x+24, h-20, t, '#374151', 'middle')
      svg += text(x+24, h-50-barH, String(tipoCounts[t]), '#111827', 'middle')
    })
    const total = tipos.reduce((s,t)=>s + (tipoCounts[t]||0), 0)
    if (total === 0) { svg += text(w/2, h/2, 'Sin datos', '#6b7280', 'middle') }
    svg += svgFooter()
    fs.writeFileSync(path.join(outDir, 'despues_actividades_por_material.svg'), svg, 'utf8')
  }
  // line chart points per day (last 7 days)
  {
    const days = buildDays(actsAfter)
    const w = 480, h = 240
    const maxLine = Math.max(1, ...days.map(d=>d.total))
    const pts = days.map((d,i)=>{
      const x = 40 + i * ((w-80)/(days.length-1))
      const y = h-40 - (d.total/maxLine)*160
      return `${x},${y}`
    }).join(' ')
    let svg = svgHeader(w,h)
    svg += line(40, h-40, w-40, h-40)
    svg += line(40, 40, 40, h-40)
    svg += polyline(pts, '#3b82f6')
    days.forEach((d,i)=>{
      const x = 40 + i * ((w-80)/(days.length-1))
      svg += text(x, h-20, d.label, '#374151', 'middle')
    })
    svg += svgFooter()
    fs.writeFileSync(path.join(outDir, 'despues_puntos_por_dia.svg'), svg, 'utf8')
  }
  // KPIs
  const totalActividades = actsAfter.length
  const lastDays = buildDays(actsAfter)
  const puntosUltimos7 = lastDays.reduce((sum,d)=>sum + d.total, 0)
  const promedioDiario = Math.round((puntosUltimos7 / lastDays.length) * 100) / 100
  const topMaterial = Object.entries(tipoCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'N/A'
  const kpiMd = `\n\n## KPIs del Periodo\n- Usuario del reporte: ${targetEmail}\n- Total de actividades: ${totalActividades}\n- Material más reciclado: ${topMaterial}\n- Puntos en los últimos 7 días: ${puntosUltimos7}\n- Promedio diario (7 días): ${promedioDiario}\n`
  const mdFile = path.join(process.cwd(), 'docs', 'Resultados_UCV_Reciclaje.md')
  try { fs.appendFileSync(mdFile, kpiMd, 'utf8') } catch {}
  console.log('Charts exported to', outDir, 'and KPIs appended to docs/Resultados_UCV_Reciclaje.md')
}

main().catch(err=>{ console.error(err?.message || err); process.exit(1) })
