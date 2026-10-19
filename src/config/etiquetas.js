// Textos visibles de roles y estados: un solo lugar para que todas las pantallas digan lo mismo.
// Los colores o clases CSS de cada estado los decide cada componente (dependen de su estilo).
import { ROLES } from './constants'
import { t } from '../shared/i18n'

// Cada mapa devuelve el texto en el idioma activo al leerse (en español, el mismo texto)
const traducido = (mapa) => new Proxy(mapa, { get: (o, k) => (typeof o[k] === 'string' ? t(o[k]) : o[k]) })

/** Nombre del rol de una persona ("Supervisor", "Administrador"...) */
export const ETIQUETA_ROL = traducido({
  [ROLES.ESTUDIANTE]:         'Estudiante',
  [ROLES.EMPRESA]:            'Empresa',
  [ROLES.COORDINADOR]:        'Coordinador',
  [ROLES.SUPERVISOR_EMPRESA]: 'Supervisor',
  [ROLES.ADMIN_INSTITUCION]:  'Administrador',
  [ROLES.PLATAFORMA]:         'Plataforma',
})

/** Cómo se presenta quien escribe un aviso o mensaje: coordinador y administrador son "Coordinación" */
export const ETIQUETA_ROL_AUTOR = traducido({
  [ROLES.COORDINADOR]:        'Coordinación',
  [ROLES.ADMIN_INSTITUCION]:  'Coordinación',
  [ROLES.EMPRESA]:            'Empresa',
  [ROLES.SUPERVISOR_EMPRESA]: 'Supervisor',
  [ROLES.ESTUDIANTE]:         'Estudiante',
})

/** Rol en plural (conteos de usuarios) */
export const ETIQUETA_ROL_PLURAL = traducido({
  [ROLES.ESTUDIANTE]:         'Estudiantes',
  [ROLES.EMPRESA]:            'Empresas',
  [ROLES.SUPERVISOR_EMPRESA]: 'Supervisores',
  [ROLES.COORDINADOR]:        'Coordinadores',
  [ROLES.ADMIN_INSTITUCION]:  'Administradores',
})

/** Estados de una solicitud/práctica, en el orden en que se muestran en filtros */
export const ESTADOS_SOLICITUD_EN_ORDEN = ['PENDIENTE', 'APROBADA', 'EN_CURSO', 'RECHAZADA', 'FINALIZADA', 'CANCELADA']

export const ETIQUETA_ESTADO_SOLICITUD = traducido({
  PENDIENTE:  'Pendiente',
  APROBADA:   'Aprobada',
  EN_CURSO:   'En curso',
  RECHAZADA:  'Rechazada',
  FINALIZADA: 'Finalizada',
  CANCELADA:  'Cancelada',
})

/** Tono del sistema de diseño para cada estado (shared/ui Estado): ok | pendiente | peligro | info | neutro | logro */
export const TONO_ESTADO_SOLICITUD = {
  PENDIENTE:  'pendiente',
  APROBADA:   'ok',
  EN_CURSO:   'info',
  RECHAZADA:  'peligro',
  FINALIZADA: 'logro',
  CANCELADA:  'neutro',
}

/** Estado de un registro de horas (solo cuentan las aprobadas) */
export const ETIQUETA_ESTADO_HORAS = traducido({ PENDIENTE: 'Pendiente', APROBADO: 'Aprobado', RECHAZADO: 'Rechazado' })
export const TONO_ESTADO_HORAS = { PENDIENTE: 'pendiente', APROBADO: 'ok', RECHAZADO: 'peligro' }
