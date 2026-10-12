// API pública de la feature reportes: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { getEstudiantesRiesgo, getKPIs } from './api/reporteApi'
export { default as ReportesPage } from './pages/ReportesPage'
