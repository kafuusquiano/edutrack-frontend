// Piezas pequeñas de estado: Estado (píldora con punto y texto), Contador (número en el menú) y Avatar.
// El texto del estado lo pone quien la usa, desde config/etiquetas.js; aquí solo se decide el tono.
import './Etiquetas.css'

/** tono: ok | pendiente | peligro | info | neutro */
export const Estado = ({ tono = 'neutro', children, className = '' }) => (
  <span className={`ui-estado ui-estado--${tono} ${className}`}>
    <span className="ui-estado__punto" aria-hidden="true" />
    {children}
  </span>
)

/** Contador del menú o de una pestaña. No se muestra en 0. */
export const Contador = ({ valor, max = 99, etiqueta, className = '' }) => {
  if (!valor) return null
  return (
    <span className={`ui-contador ${className}`} aria-label={etiqueta ? `${valor} ${etiqueta}` : undefined}>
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
