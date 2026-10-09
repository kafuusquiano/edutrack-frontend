// API pública de la feature curriculum: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { cambiarVisibilidadCv, eliminarCv, getArchivoCv, getMiCv, subirCv } from './api/cvApi'
export { default as BotonVerCv } from './components/BotonVerCv'
export { default as TalentoPage } from './pages/TalentoPage'
