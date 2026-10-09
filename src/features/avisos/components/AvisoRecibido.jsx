// Aviso en la bandeja del estudiante: se abre para leerlo (y queda leído)
import { forwardRef } from 'react'
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronDown, Circle } from 'lucide-react'
import { ListaAdjuntos } from '../../comunicacion'
import { formatDate, formatDateTime, diasRestantes } from '../../../shared/utils/formatDate'
import { etiquetaAutor } from '../utils/etiquetas'
import '../../../shared/styles/paneles.css'

const Plazo = ({ fecha, completado }) => {
  if (!fecha) return null
  const dias = diasRestantes(fecha)
  const vencido = !completado && dias < 0
  const cercano = !completado && dias >= 0 && dias <= 3
  return (
    <span className={`av-plazo${vencido ? ' av-plazo--vencido' : cercano ? ' av-plazo--cercano' : ''}`}>
      <CalendarClock size={13} aria-hidden="true" />
      {vencido ? 'Venció el ' : 'Hasta el '}{formatDate(fecha)}
    </span>
  )
}

const AvisoRecibido = forwardRef(({ aviso, abierto, onAlternar, onCompletar, completando }, ref) => {
  const leido = Boolean(aviso.leidoEn)
  const hecho = Boolean(aviso.completadoEn)

  return (
    <article ref={ref} className={`av-card${!leido ? ' av-card--nuevo' : ''}${aviso.importante ? ' av-card--importante' : ''}`}>
      <button type="button" className="av-card__cabecera" onClick={onAlternar} aria-expanded={abierto}>
        <div className="av-card__titulos">
          <div className="av-card__fila">
            {!leido && <span className="av-punto" aria-label="Sin leer" />}
            {aviso.importante && (
              <span className="av-etiqueta av-etiqueta--importante">
                <AlertTriangle size={12} aria-hidden="true" /> Importante
              </span>
            )}
            <h3 className="av-card__titulo">{aviso.titulo}</h3>
          </div>
          <p className="av-card__meta">
            {etiquetaAutor(aviso)} · {formatDateTime(aviso.creadoEn)}
          </p>
        </div>
        <div className="av-card__estado">
          {aviso.requiereAccion && (
            <span className={`av-etiqueta ${hecho ? 'av-etiqueta--hecho' : 'av-etiqueta--pendiente'}`}>
              {hecho ? 'Hecho' : 'Pendiente'}
            </span>
          )}
          <ChevronDown size={16} className={`av-card__flecha${abierto ? ' av-card__flecha--abierta' : ''}`} aria-hidden="true" />
        </div>
      </button>

      {abierto && (
        <div className="av-card__cuerpo">
          <p className="av-texto">{aviso.cuerpo}</p>
          <ListaAdjuntos adjuntos={aviso.adjuntos} />
          {aviso.requiereAccion && (
            <div className="av-tarea">
              <Plazo fecha={aviso.fechaLimite} completado={hecho} />
              <button type="button" className={`com-btn ${hecho ? 'com-btn--sec' : 'com-btn--ok'}`}
                onClick={() => onCompletar(!hecho)} disabled={completando}>
                {hecho ? <Circle size={15} aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
                {hecho ? 'Marcar como pendiente' : 'Marcar como hecho'}
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  )
})

AvisoRecibido.displayName = 'AvisoRecibido'

export default AvisoRecibido
