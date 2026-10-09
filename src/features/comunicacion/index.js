// API pública de la feature comunicacion: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

// Estilos de los componentes públicos (adjuntos, selector de archivos, avatar): llegan con la feature
import './components/comunicacion.css'

export { default as Avatar } from './components/Avatar'
export { default as ListaAdjuntos } from './components/ListaAdjuntos'
export { default as SelectorArchivos } from './components/SelectorArchivos'
export { ACCEPT, agregarArchivos, tamanoLegible } from './utils/archivos'
