// API pública de la feature mensajes: lo único que pueden importar las demás features y app/.
// Lo que no está aquí es interno de la feature.

export { contarMensajesNoLeidos } from './api/mensajesApi'
export { default as MensajesPage } from './pages/MensajesPage'
