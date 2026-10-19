// Rutas principales de cada rol: único lugar a actualizar al agregar un rol
import { ROLES } from './constants'

export const RUTAS_POR_ROL = {
  [ROLES.ESTUDIANTE]: {
    inicio:         '/estudiante/dashboard',
    perfil:         '/estudiante/perfil',
    notificaciones: '/estudiante/notificaciones',
    configuracion:  '/estudiante/configuracion',
    avisos:         '/estudiante/avisos',
    mensajes:       '/estudiante/mensajes',
    seguimiento:    '/estudiante/seguimiento',
    calendario:     '/estudiante/calendario',
    ofertas:        '/estudiante/ofertas',
    practicas:      '/estudiante/seguimiento',
    evaluaciones:   '/estudiante/evaluaciones',
    horas:          '/estudiante/horas',
  },
  [ROLES.EMPRESA]: {
    inicio:         '/empresa/dashboard',
    perfil:         '/empresa/perfil',
    notificaciones: '/empresa/notificaciones',
    configuracion:  '/empresa/configuracion',
    avisos:         '/empresa/avisos',
    mensajes:       '/empresa/mensajes',
    seguimiento:    '/empresa/seguimiento',
    calendario:     '/empresa/calendario',
    ofertas:        '/empresa/ofertas',
    practicas:      '/empresa/seguimiento',
    practicantes:   '/empresa/practicantes',
    convenios:      '/empresa/dashboard',      // sus convenios están en el Inicio
    evaluaciones:   '/empresa/evaluaciones',
    horas:          '/empresa/revision',
    revision:       '/empresa/revision',
  },
  [ROLES.SUPERVISOR_EMPRESA]: {
    inicio:         '/supervisor/practicantes',
    perfil:         '/supervisor/perfil',
    notificaciones: '/supervisor/notificaciones',
    configuracion:  '/supervisor/configuracion',
    avisos:         '/supervisor/avisos',
    mensajes:       '/supervisor/mensajes',
    seguimiento:    '/supervisor/seguimiento',
    calendario:     '/supervisor/calendario',
    practicas:      '/supervisor/seguimiento',
    practicantes:   '/supervisor/practicantes',
    evaluaciones:   '/supervisor/evaluaciones',
    horas:          '/supervisor/revision',
    revision:       '/supervisor/revision',
  },
  [ROLES.COORDINADOR]: {
    inicio:         '/coordinador/dashboard',
    perfil:         '/coordinador/perfil',
    notificaciones: '/coordinador/notificaciones',
    configuracion:  '/coordinador/configuracion',
    avisos:         '/coordinador/avisos',
    mensajes:       '/coordinador/mensajes',
    seguimiento:    '/coordinador/seguimiento',
    calendario:     '/coordinador/calendario',
    ofertas:        '/coordinador/ofertas',
    practicas:      '/coordinador/seguimiento',
    horas:          '/coordinador/revision',
    revision:       '/coordinador/revision',
    convenios:      '/coordinador/convenios',
  },
  // El administrador usa las pantallas de coordinación + Usuarios e Institución
  [ROLES.ADMIN_INSTITUCION]: {
    inicio:         '/coordinador/dashboard',
    perfil:         '/admin/perfil',
    notificaciones: '/coordinador/notificaciones',
    configuracion:  '/coordinador/configuracion',
    avisos:         '/coordinador/avisos',
    mensajes:       '/coordinador/mensajes',
    seguimiento:    '/coordinador/seguimiento',
    calendario:     '/coordinador/calendario',
    ofertas:        '/coordinador/ofertas',
    practicas:      '/coordinador/seguimiento',
    horas:          '/coordinador/revision',
    revision:       '/coordinador/revision',
    convenios:      '/coordinador/convenios',
  },
  // Dueño del servicio: solo el panel de instituciones y su cuenta
  [ROLES.PLATAFORMA]: {
    inicio:         '/plataforma/instituciones',
    perfil:         '/plataforma/configuracion',
    notificaciones: '/plataforma/configuracion',
    configuracion:  '/plataforma/configuracion',
  },
}

/** Ruta de inicio tras iniciar sesión; '/' si el rol no tiene rutas (no debería ocurrir). */
export const rutaInicio = (rol) => RUTAS_POR_ROL[rol]?.inicio || '/'

// Enlace que se intentó abrir sin sesión (p. ej. desde un correo): tras iniciar sesión se vuelve a él.
// sessionStorage: sobrevive al paso por la verificación en 2 pasos y se borra al cerrar la pestaña.
const CLAVE_VOLVER = 'edutrack-volver'
export const recordarDestino = (ruta) => {
  try { sessionStorage.setItem(CLAVE_VOLVER, ruta) } catch { /* sin almacenamiento: se irá al inicio */ }
}

/** Al cerrar sesión no se guarda la página en la que se estaba */
export const olvidarDestino = () => {
  try { sessionStorage.removeItem(CLAVE_VOLVER) } catch { /* nada */ }
}

/** Destino tras iniciar sesión: el enlace pendiente si es una ruta del mismo rol; si no, su inicio. */
export const rutaTrasLogin = (rol) => {
  let destino = null
  try { destino = sessionStorage.getItem(CLAVE_VOLVER); sessionStorage.removeItem(CLAVE_VOLVER) } catch { /* nada */ }
  const inicio = rutaInicio(rol)
  const seccionRol = inicio.split('/')[1]
  return destino && destino.startsWith('/') && destino.split('/')[1] === seccionRol ? destino : inicio
}


/**
 * Ruta de una notificación: el backend guarda un enlace por sección ("avisos?aviso=3",
 * "mensajes?solicitud=2&canal=EMPRESA") y aquí se antepone la ruta del rol de quien la abre.
 */
export const rutaDeEnlace = (rol, enlace) => {
  if (!enlace) return null
  const [seccion, consulta] = enlace.split('?')
  const base = RUTAS_POR_ROL[rol]?.[seccion]
  return base ? (consulta ? `${base}?${consulta}` : base) : null
}
