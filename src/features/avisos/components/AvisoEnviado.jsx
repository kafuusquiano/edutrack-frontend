// Aviso en la bandeja de quien lo envió: alcance, lecturas y tareas completadas
import { AlertTriangle, CalendarClock, Trash2, Users } from 'lucide-react'
import { ListaAdjuntos } from '../../comunicacion'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import { porcentaje } from '../utils/etiquetas'
import '../../../shared/styles/paneles.css'

const Barra = ({ etiqueta, valor, total }) => (
  <div className="av-barra">
    <div className="av-barra__texto">
      <span>{etiqueta}</span>
      <strong>{valor} de {total}</strong>
    </div>
    <div className="av-barra__pista" role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={total}
      aria-label={etiqueta}>
      <div className="av-barra__relleno" style={{ width: `${porcentaje(valor, total)}%` }} />
    </div>
  </div>
)

const AvisoEnviado = ({ aviso, onVerDestinatarios, onRetirar }) => (
  <article className={`av-card${aviso.importante ? ' av-card--importante' : ''}`}>
    <div className="av-card__cabecera av-card__cabecera--estatica">
      <div className="av-card__titulos">
        <div className="av-card__fila">
          {aviso.importante && (
            <span className="av-etiqueta av-etiqueta--importante">
              <AlertTriangle size={12} aria-hidden="true" /> Importante
            </span>
          )}
          <h3 className="av-card__titulo">{aviso.titulo}</h3>
        </div>
        <p className="av-card__meta">Para: {aviso.alcanceDetalle} · {formatDateTime(aviso.creadoEn)}</p>
      </div>
    </div>

    <div className="av-card__cuerpo">
      <p className="av-texto av-texto--recortado">{aviso.cuerpo}</p>
      <ListaAdjuntos adjuntos={aviso.adjuntos} compacta />
      <div className="av-estadisticas">
        <Barra etiqueta="Leído" valor={aviso.leidos} total={aviso.totalDestinatarios} />
        {aviso.requiereAccion && <Barra etiqueta="Hecho" valor={aviso.completados} total={aviso.totalDestinatarios} />}
      </div>
      <div className="av-card__pie">
        {aviso.fechaLimite && (
          <span className="av-plazo"><CalendarClock size={13} aria-hidden="true" /> Hasta el {formatDate(aviso.fechaLimite)}</span>
        )}
        <div className="av-card__botones">
          <button type="button" className="com-btn com-btn--sec com-btn--sm" onClick={onVerDestinatarios}>
            <Users size={14} aria-hidden="true" /> Ver destinatarios
          </button>
          <button type="button" className="com-btn com-btn--peligro com-btn--sm" onClick={onRetirar}>
            <Trash2 size={14} aria-hidden="true" /> Retirar
          </button>
        </div>
      </div>
    </div>
  </article>
)

export default AvisoEnviado
