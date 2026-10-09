// Contadores del menú y la campana que se refrescan en tiempo real (los usa TiempoRealProvider)
import { contarNoLeidas } from '../features/notificaciones'
import { contarMensajesNoLeidos } from '../features/mensajes'
import { contarAvisosNoLeidos } from '../features/avisos'
import { ROLES } from '../config/constants'

export const CONSULTAS_CONTADORES = {
  notificaciones: () => contarNoLeidas(),
  // La cuenta de plataforma no participa en chats
  mensajes:       (user) => (user.rol === ROLES.PLATAFORMA ? null : contarMensajesNoLeidos()),
  // Los avisos los reciben los estudiantes
  avisos:         (user) => (user.rol === ROLES.ESTUDIANTE ? contarAvisosNoLeidos() : null),
}
