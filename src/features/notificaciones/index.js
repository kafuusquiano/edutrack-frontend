// API pública de la feature notificaciones: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { contarNoLeidas, getMisNotificaciones, marcarLeida } from './api/notificacionApi'
export { default as NotificacionesPage } from './pages/NotificacionesPage'
