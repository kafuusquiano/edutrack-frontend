// Mensajes dentro de la pantalla: Aviso (información o problema con su salida), EstadoVacio y EstadoError.
// Iconos por significado (no un triángulo para todo): pendiente es un reloj (algo que espera), error un círculo
// con signo, sin conexión una nube tachada. Van dentro de una ficha o un halo del mismo tono.
import { CircleAlert, CircleCheck, Clock3, CloudOff, Inbox, Info, RefreshCw } from 'lucide-react'
import Boton from './Boton'
import { t, tx } from '../i18n'
import './Avisos.css'

const ICONO = { info: Info, ok: CircleCheck, pendiente: Clock3, peligro: CircleAlert }

/** tono: info | ok | pendiente | peligro. Los de peligro se anuncian a lectores de pantalla. */
export const Aviso = ({ tono = 'info', titulo, children, accion, className = '' }) => {
  const Icono = ICONO[tono] || Info
  return (
    <div className={`ui-aviso ui-aviso--${tono} ${className}`} role={tono === 'peligro' ? 'alert' : 'status'}>
      <span className="ui-aviso__ficha" aria-hidden="true"><Icono className="ui-aviso__icono" size={16} strokeWidth={2.2} /></span>
      <div className="ui-aviso__texto">
        {titulo && <strong>{tx(titulo)}</strong>}
        {children && <div>{tx(children)}</div>}
      </div>
      {accion && <div className="ui-aviso__accion">{accion}</div>}
    </div>
  )
}

/** Lista o sección sin datos: dice qué aparecerá aquí y cómo empezar. */
export const EstadoVacio = ({ icono: Icono = Inbox, titulo, children, accion, className = '' }) => (
  <div className={`ui-vacio ${className}`}>
    <span className="ui-vacio__halo" aria-hidden="true"><Icono className="ui-vacio__icono" size={26} strokeWidth={1.8} /></span>
    <p className="ui-vacio__titulo">{tx(titulo)}</p>
    {children && <p className="ui-vacio__texto">{tx(children)}</p>}
    {accion && <div className="ui-vacio__accion">{accion}</div>}
  </div>
)

/** No se pudo cargar: explica qué falló y ofrece reintentar. */
export const EstadoError = ({ titulo, children, onReintentar, className = '' }) => {
  // Sin internet: lo dice tal cual (el problema no es del sistema)
  const sinConexion = typeof navigator !== 'undefined' && navigator.onLine === false
  const Icono = sinConexion ? CloudOff : CircleAlert
  return (
    <div className={`ui-vacio ui-vacio--error ${className}`} role="alert">
      <span className="ui-vacio__halo" aria-hidden="true"><Icono className="ui-vacio__icono" size={26} strokeWidth={1.8} /></span>
      <p className="ui-vacio__titulo">{tx(titulo) || t(sinConexion ? 'Sin conexión a internet' : 'No pudimos cargar esta información')}</p>
      <p className="ui-vacio__texto">
        {sinConexion ? t('Cuando vuelva la conexión, pulsa Reintentar.') : (tx(children) || t('Inténtalo de nuevo en unos segundos. Si sigue fallando, avisa a soporte.'))}
      </p>
      {onReintentar && <div className="ui-vacio__accion"><Boton variante="secundario" icono={RefreshCw} onClick={onReintentar}>Reintentar</Boton></div>}
    </div>
  )
}
