// Piezas pequeñas de estado: Estado (píldora con indicador y texto), Contador (número en el menú) y Avatar.
// El texto del estado lo pone quien la usa, desde config/etiquetas.js; aquí solo se decide el tono.
import { Award, Check, Clock3, X } from 'lucide-react'
import { tx } from '../i18n'
import './Etiquetas.css'

// Con icono: solo para estados de un proceso (solicitud, horas, plan, evaluación). Los tonos también se usan
// como colores de categoría (tipo de documento, NPS…), donde un check o una X confundirían.
const ICONO = { ok: Check, pendiente: Clock3, peligro: X, logro: Award }

/**
 * tono: ok | pendiente | peligro | info | neutro | logro (práctica finalizada).
 * icono: muestra el icono del tono en lugar del punto; «info» (en curso) late suavemente.
 */
export const Estado = ({ tono = 'neutro', icono = false, children, className = '' }) => {
  const Icono = icono ? ICONO[tono] : null
  return (
    <span className={`ui-estado ui-estado--${tono}${icono ? ' ui-estado--con-icono' : ''} ${className}`}>
      {Icono
        ? <Icono className="ui-estado__icono" size={13} strokeWidth={2.6} aria-hidden="true" />
        : <span className="ui-estado__punto" aria-hidden="true" />}
      {tx(children)}
    </span>
  )
}

/** Contador del menú o de una pestaña. No se muestra en 0. */
export const Contador = ({ valor, max = 99, etiqueta, className = '' }) => {
  if (!valor) return null
  return (
    <span className={`ui-contador ${className}`} aria-label={etiqueta ? `${valor} ${tx(etiqueta)}` : undefined}>
      {valor > max ? `${max}+` : valor}
    </span>
  )
}

const iniciales = (nombre = '') =>
  nombre.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() || '').join('') || '?'

/** Avatar con foto o iniciales. tamano: sm (28) | md (36) | lg (64). decorativo: el nombre ya está escrito al lado. */
export const Avatar = ({ nombre, foto, tamano = 'md', decorativo = false, className = '' }) => (
  <span className={`ui-avatar ui-avatar--${tamano} ${className}`}
    role={nombre && !decorativo ? 'img' : undefined} aria-label={decorativo ? undefined : nombre || undefined}
    aria-hidden={nombre && !decorativo ? undefined : true}>
    {foto ? <img src={foto} alt="" referrerPolicy="no-referrer" /> : <span aria-hidden="true">{iniciales(nombre)}</span>}
  </span>
)
