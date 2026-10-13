// Contadores del menú y la campana que se refrescan en tiempo real (los usa TiempoRealProvider)
import { contarNoLeidas } from '../features/notificaciones'
import { contarMensajesNoLeidos } from '../features/mensajes'
import { contarAvisosNoLeidos } from '../features/avisos'
import { ROLES } from '../config/constants'

// Reciben avisos: estudiantes (de todos), empresas y supervisores (de coordinación o de su empresa)
const RECIBEN_AVISOS = [ROLES.ESTUDIANTE, ROLES.EMPRESA, ROLES.SUPERVISOR_EMPRESA]

export const CONSULTAS_CONTADORES = {
  notificaciones: () => contarNoLeidas(),
  // La cuenta de plataforma no participa en chats
  mensajes:       (user) => (user.rol === ROLES.PLATAFORMA ? null : contarMensajesNoLeidos()),
  avisos:         (user) => (RECIBEN_AVISOS.includes(user.rol) ? contarAvisosNoLeidos() : null),
}
