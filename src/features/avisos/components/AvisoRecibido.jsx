// Aviso en la bandeja del estudiante: se abre para leerlo (y queda leído). Lleva la franja de quien lo envía.
import { forwardRef } from 'react'
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronDown, Circle } from 'lucide-react'
import { ListaAdjuntos } from '../../comunicacion'
import { BandaRol, Boton, Estado } from '../../../shared/ui'
import { formatDate, formatDateTime, diasRestantes } from '../../../shared/utils/formatDate'
import { ETIQUETA_ROL_AUTOR } from '../../../config/etiquetas'
import './avisos.css'

const Plazo = ({ fecha, completado }) => {
  if (!fecha) return null
  const dias = diasRestantes(fecha)
  const vencido = !completado && dias < 0
  const cercano = !completado && dias >= 0 && dias <= 3
  return (
    <span className={`avs-plazo${vencido ? ' es-vencido' : cercano ? ' es-cercano' : ''}`}>
      <CalendarClock size={14} aria-hidden="true" />
      {vencido ? 'Venció el ' : 'Hasta el '}{formatDate(fecha)}
    </span>
  )
}

const AvisoRecibido = forwardRef(({ aviso, abierto, onAlternar, onCompletar, completando }, ref) => {
  const leido = Boolean(aviso.leidoEn)
  const hecho = Boolean(aviso.completadoEn)

  return (
    <article ref={ref} className={`avs-aviso${!leido ? ' es-nuevo' : ''}`}>
      <h2 className="avs-aviso__h">
      <button type="button" className="avs-aviso__cabecera" onClick={onAlternar} aria-expanded={abierto}>
        <span className="avs-aviso__quien">
          <BandaRol rol={aviso.autorRol} className="avs-banda">{ETIQUETA_ROL_AUTOR[aviso.autorRol] || 'Aviso'}</BandaRol>
        </span>
        <span className="avs-aviso__titulos">
          <span className="avs-aviso__fila">
            {!leido && <><span className="avs-punto" aria-hidden="true" /><span className="ds-oculto">Sin leer: </span></>}
            <span className="avs-aviso__titulo">{aviso.titulo}</span>
          </span>
          <span className="avs-aviso__meta">{aviso.autorEmpresa ? `${aviso.autorNombre} · ${aviso.autorEmpresa}` : aviso.autorNombre} · {formatDateTime(aviso.creadoEn)}</span>
        </span>
        <span className="avs-aviso__estado">
          {aviso.importante && <span className="avs-importante"><AlertTriangle size={13} aria-hidden="true" /> Importante</span>}
          {aviso.requiereAccion && <Estado tono={hecho ? 'ok' : 'pendiente'}>{hecho ? 'Hecho' : 'Pendiente'}</Estado>}
          <ChevronDown size={18} className={`avs-flecha${abierto ? ' es-abierta' : ''}`} aria-hidden="true" />
        </span>
      </button>
      </h2>

      {abierto && (
        <div className="avs-aviso__cuerpo">
          <p className="avs-texto">{aviso.cuerpo}</p>
          <ListaAdjuntos adjuntos={aviso.adjuntos} />
          {aviso.requiereAccion && (
            <div className="avs-tarea">
              <Plazo fecha={aviso.fechaLimite} completado={hecho} />
              <Boton variante={hecho ? 'secundario' : 'primario'} icono={hecho ? Circle : CheckCircle2}
                cargando={completando} onClick={() => onCompletar(!hecho)}>
                {hecho ? 'Marcar como pendiente' : 'Marcar como hecho'}
              </Boton>
            </div>
          )}
        </div>
      )}
    </article>
  )
})

AvisoRecibido.displayName = 'AvisoRecibido'

export default AvisoRecibido
