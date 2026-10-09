// API pública de la feature empresa: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { getEmpresas, getMiEmpresa, updateMiEmpresa } from './api/empresaApi'
export { default as PracticantesPage } from './pages/PracticantesPage'
export { default as SupervisoresPage } from './pages/SupervisoresPage'
