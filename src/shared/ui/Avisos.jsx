// Mensajes dentro de la pantalla: Aviso (información o problema con su salida), EstadoVacio y EstadoError.
import { AlertTriangle, CheckCircle2, Info, XCircle, Inbox, RefreshCw } from 'lucide-react'
import Boton from './Boton'
import './Avisos.css'

const ICONO = { info: Info, ok: CheckCircle2, pendiente: AlertTriangle, peligro: XCircle }

/** tono: info | ok | pendiente | peligro. Los de peligro se anuncian a lectores de pantalla. */
export const Aviso = ({ tono = 'info', titulo, children, accion, className = '' }) => {
  const Icono = ICONO[tono] || Info
  return (
    <div className={`ui-aviso ui-aviso--${tono} ${className}`} role={tono === 'peligro' ? 'alert' : 'status'}>
      <Icono className="ui-aviso__icono" size={18} aria-hidden="true" />
      <div className="ui-aviso__texto">
        {titulo && <strong>{titulo}</strong>}
        {children && <div>{children}</div>}
      </div>
      {accion && <div className="ui-aviso__accion">{accion}</div>}
    </div>
  )
}

/** Lista o sección sin datos: dice qué aparecerá aquí y cómo empezar. */
export const EstadoVacio = ({ icono: Icono = Inbox, titulo, children, accion, className = '' }) => (
  <div className={`ui-vacio ${className}`}>
    <Icono className="ui-vacio__icono" size={28} aria-hidden="true" />
    <p className="ui-vacio__titulo">{titulo}</p>
    {children && <p className="ui-vacio__texto">{children}</p>}
    {accion && <div className="ui-vacio__accion">{accion}</div>}
  </div>
)

/** No se pudo cargar: explica qué falló y ofrece reintentar. */
export const EstadoError = ({ titulo = 'No pudimos cargar esta información', children, onReintentar, className = '' }) => (
  <div className={`ui-vacio ui-vacio--error ${className}`} role="alert">
    <XCircle className="ui-vacio__icono" size={28} aria-hidden="true" />
    <p className="ui-vacio__titulo">{titulo}</p>
    <p className="ui-vacio__texto">{children || 'Revisa tu conexión e inténtalo de nuevo. Si sigue fallando, avisa a soporte.'}</p>
    {onReintentar && <div className="ui-vacio__accion"><Boton variante="secundario" icono={RefreshCw} onClick={onReintentar}>Reintentar</Boton></div>}
  </div>
)
