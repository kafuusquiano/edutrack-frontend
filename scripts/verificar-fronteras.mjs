// Fronteras entre capas y features del frontend (ver docs/arquitectura). Corre antes de cada build.
//
//   app/       → puede usar todo; las features solo por su index.js
//   features/x → su propia feature, el index.js de otras features, shared/, config/ y assets/
//   shared/    → shared/, config/ y assets/ (nada de features ni app)
//   config/    → config/ y shared/i18n (las etiquetas se traducen; i18n no usa config/, así que no hay ciclo)
//   Además: sin ciclos entre features.
//
// Si una regla falla: exporta lo necesario en el index.js de la feature, o mueve la pieza a shared/ si es genérica.
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../src')
const EXTENSIONES = ['', '.js', '.jsx', '/index.js', '/index.jsx']
const RE_IMPORT = /(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|(?:^|\n)\s*import\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g

const archivos = []
const recorrer = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) recorrer(p)
    else if (/\.(jsx?|css)$/.test(e.name)) archivos.push(path.relative(SRC, p).split(path.sep).join('/'))
  }
}
recorrer(SRC)
const existe = new Set(archivos)
const todos = new Set()
const recorrerTodo = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) recorrerTodo(p)
    else todos.add(path.relative(SRC, p).split(path.sep).join('/'))
  }
}
recorrerTodo(SRC)

const resolver = (desde, spec) => {
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(desde), spec))
  for (const e of EXTENSIONES) if (todos.has(base + e)) return base + e
  return null
}
const capa = (p) => p.split('/')[0]
const feature = (p) => (p.startsWith('features/') ? p.split('/')[1] : null)

const errores = []
const grafo = new Map()

for (const archivo of archivos.filter(a => /\.jsx?$/.test(a))) {
  const texto = fs.readFileSync(path.join(SRC, archivo), 'utf8').replace(/^\s*\/\/.*$/gm, '')
  for (const m of texto.matchAll(RE_IMPORT)) {
    const spec = m[1] || m[2] || m[3]
    const destino = resolver(archivo, spec)
    if (!destino) { errores.push(`${archivo}: no se encuentra '${spec}'`); continue }
    const [co, cd] = [capa(archivo), capa(destino)]
    const [fo, fd] = [feature(archivo), feature(destino)]
    const esIndice = fd && destino === `features/${fd}/index.js`

    if (co === 'config' && cd !== 'config' && !destino.startsWith('shared/i18n/')) errores.push(`${archivo}: config/ solo puede usar config/ y shared/i18n (usa ${destino})`)
    if (co === 'shared' && ['features', 'app'].includes(cd)) errores.push(`${archivo}: shared/ no puede usar ${cd}/ (usa ${destino})`)
    if (co === 'features' && cd === 'app') errores.push(`${archivo}: una feature no puede usar app/ (usa ${destino})`)
    if (fd && fd !== fo && !esIndice) errores.push(`${archivo}: entra al interior de la feature ${fd} (${destino}); usa features/${fd}/index.js`)
    if (fo && fd && fo !== fd) {
      if (!grafo.has(fo)) grafo.set(fo, new Set())
      grafo.get(fo).add(fd)
    }
  }
}

// Ciclos entre features (DFS)
const estado = new Map()
const pila = []
const visitar = (f) => {
  estado.set(f, 'visitando'); pila.push(f)
  for (const g of grafo.get(f) || []) {
    if (estado.get(g) === 'visitando') errores.push(`ciclo entre features: ${[...pila.slice(pila.indexOf(g)), g].join(' -> ')}`)
    else if (!estado.has(g)) visitar(g)
  }
  pila.pop(); estado.set(f, 'hecho')
}
for (const f of grafo.keys()) if (!estado.has(f)) visitar(f)

if (errores.length) {
  console.error(`✗ Fronteras del frontend: ${errores.length} problema(s)`)
  errores.forEach(e => console.error('  - ' + e))
  process.exit(1)
}
console.log(`✓ Fronteras del frontend: ${archivos.length} archivos, ${grafo.size} features con dependencias, sin ciclos`)
