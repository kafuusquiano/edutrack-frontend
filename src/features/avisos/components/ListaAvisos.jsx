// Columna izquierda de la bandeja: un aviso por fila (título, quién lo envió o a quién, fecha y estado).
// El elegido queda resaltado; el detalle se muestra a la derecha (o en su propia vista en el celular).
import { Flag, CalendarDays, Paperclip, UserRound, Users } from 'lucide-react'
import { Estado } from '../../../shared/ui'
import { formatDateTime } from '../../../shared/utils/formatDate'
import { etiquetaAutor } from '../utils/etiquetas'
import { t } from '../../../shared/i18n'

const ListaAvisos = ({ avisos, seleccionado, onElegir, enviados = false, etiqueta }) => (
  <ul className="avs-items" aria-label={etiqueta}>
    {avisos.map(a => {
      const nuevo = !enviados && !a.leidoEn
      const activo = a.id === seleccionado
      return (
        <li key={a.id}>
          <button type="button" className={`avs-item${activo ? ' es-activo' : ''}${nuevo ? ' es-nuevo' : ''}${a.importante ? ' es-importante' : ''}`}
            onClick={() => onElegir(a.id)} aria-current={activo ? 'true' : undefined}>
            <span className="avs-item__titulo">
              {nuevo && <><span className="avs-punto" aria-hidden="true" /><span className="ds-oculto">{t('Sin leer:')} </span></>}
              {a.importante && <Flag size={14} className="avs-item__alerta" aria-label={t('Importante')} />}
              <span className="avs-item__texto">{a.titulo}</span>
            </span>
            <span className="avs-item__meta">
              {enviados
                ? <><Users size={13} aria-hidden="true" /> {t('Para:')} {t(a.alcanceDetalle)}</>
                : <><UserRound size={13} aria-hidden="true" /> {t('Por:')} {etiquetaAutor(a)}</>}
            </span>
            <span className="avs-item__pie">
              <span className="avs-item__fecha"><CalendarDays size={13} aria-hidden="true" /> {formatDateTime(a.creadoEn)}</span>
              {a.adjuntos?.length > 0 && <span className="avs-item__adjuntos"><Paperclip size={13} aria-hidden="true" />{a.adjuntos.length}</span>}
              {enviados
                ? <span className="avs-item__lecturas">{a.leidos}/{a.totalDestinatarios} {t('leído')}</span>
                : a.requiereAccion && <Estado tono={a.completadoEn ? 'ok' : 'pendiente'}>{a.completadoEn ? 'Hecho' : 'Pendiente'}</Estado>}
            </span>
          </button>
        </li>
      )
    })}
  </ul>
)

export default ListaAvisos
