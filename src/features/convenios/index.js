// API pública de la feature convenios: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { getConvenios, getConveniosPorVencer } from './api/convenioApi'
export { default as ConvenioCard } from './components/ConvenioCard'
export { default as ConveniosPorVencer } from './components/ConveniosPorVencer'
export { default as ConveniosPage } from './pages/ConveniosPage'
