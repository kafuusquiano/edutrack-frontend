// Rutas principales de cada rol: único lugar a actualizar al agregar un rol
import { ROLES } from './constants'

export const RUTAS_POR_ROL = {
  [ROLES.ESTUDIANTE]: {
    inicio:         '/estudiante/dashboard',
    perfil:         '/estudiante/perfil',
    notificaciones: '/estudiante/notificaciones',
    configuracion:  '/estudiante/configuracion',
  },
  [ROLES.EMPRESA]: {
    inicio:         '/empresa/dashboard',
    perfil:         '/empresa/perfil',
    notificaciones: '/empresa/notificaciones',
    configuracion:  '/empresa/configuracion',
  },
  [ROLES.SUPERVISOR_EMPRESA]: {
    inicio:         '/supervisor/practicantes',
    perfil:         '/supervisor/perfil',
    notificaciones: '/supervisor/notificaciones',
    configuracion:  '/supervisor/configuracion',
  },
  [ROLES.COORDINADOR]: {
    inicio:         '/coordinador/dashboard',
    perfil:         '/coordinador/perfil',
    notificaciones: '/coordinador/notificaciones',
    configuracion:  '/coordinador/configuracion',
  },
  // El administrador usa las pantallas de coordinación + Usuarios e Institución
  [ROLES.ADMIN_INSTITUCION]: {
    inicio:         '/coordinador/dashboard',
    perfil:         '/admin/perfil',
    notificaciones: '/coordinador/notificaciones',
    configuracion:  '/coordinador/configuracion',
  },
}

/** Ruta de inicio tras iniciar sesión; '/' si el rol no tiene rutas (no debería ocurrir). */
export const rutaInicio = (rol) => RUTAS_POR_ROL[rol]?.inicio || '/'
