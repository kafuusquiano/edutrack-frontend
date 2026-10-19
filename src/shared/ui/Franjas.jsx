// Movimiento distintivo de EduTrack: las tres partes de una práctica como franjas de credencial.
// <FranjasPartes actua="empresa" /> enciende la parte que debe actuar; las otras quedan apagadas.
// <BandaRol rol="COORDINADOR" /> es la franja del rol de quien usa la app (barra superior, perfil).
import { ROLES } from '../../config/constants'
import { t } from '../i18n'
import './Franjas.css'

export const PARTES = {
  institucion: { inicial: 'I', nombre: 'Institución' },
  empresa:     { inicial: 'E', nombre: 'Empresa' },
  estudiante:  { inicial: 'A', nombre: 'Estudiante' },
}

/** Parte de la práctica a la que pertenece cada rol */
export const PARTE_DE_ROL = {
  [ROLES.COORDINADOR]: 'institucion',
  [ROLES.ADMIN_INSTITUCION]: 'institucion',
  [ROLES.PLATAFORMA]: 'institucion',
  [ROLES.EMPRESA]: 'empresa',
  [ROLES.SUPERVISOR_EMPRESA]: 'empresa',
  [ROLES.ESTUDIANTE]: 'estudiante',
}

export const FranjasPartes = ({ actua: valor = null, className = '' }) => {
  // Acepta la parte ('empresa') o un rol del backend ('SUPERVISOR_EMPRESA'); un valor desconocido no enciende nada
  const actua = PARTES[valor] ? valor : PARTE_DE_ROL[valor] || null
  const etiqueta = actua ? t('Debe actuar: {{parte}}', { parte: t(PARTES[actua].nombre) }) : t('Nadie tiene acciones pendientes')
  return (
    <span className={`ui-franjas ${className}`} role="img" aria-label={etiqueta} title={etiqueta}>
      {Object.entries(PARTES).map(([clave, p]) => (
        <span key={clave} className={`ui-franjas__parte ui-franjas__parte--${clave}${actua === clave ? ' es-activa' : ''}`}>
          {p.inicial}
        </span>
      ))}
    </span>
  )
}

export const BandaRol = ({ rol, children, className = '' }) => {
  const parte = PARTE_DE_ROL[rol] || 'institucion'
  return <span className={`ui-banda ui-banda--${parte} ${className}`}>{children}</span>
}
