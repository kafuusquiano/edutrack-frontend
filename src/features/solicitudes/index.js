// API pública de la feature solicitudes: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { asignarSupervisor, getMisSolicitudes, getSolicitudes, updateEstadoSolicitud } from './api/solicitudApi'
export { default as EstadoSolicitud } from './components/EstadoSolicitud'
export { default as SolicitudesPage } from './pages/SolicitudesPage'
export { parteQueActuaSolicitud } from './hooks/useSolicitudes'
