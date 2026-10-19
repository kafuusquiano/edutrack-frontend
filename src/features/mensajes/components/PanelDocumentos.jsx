// Panel derecho: documentos obligatorios de la práctica, pedidos pendientes y "Solicitar documento"
import { useState } from 'react'
import { CheckCircle2, Circle, FilePlus2, X } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { getEstadoDocumentos } from '../api/mensajesApi'
import { useEventosTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Boton, Campo, Dialogo } from '../../../shared/ui'
import { formatDate } from '../../../shared/utils/formatDate'
import './mensajes.css'
import { t } from '../../../shared/i18n'

const TIPOS = [
  { valor: 'CARTA_PRESENTACION', etiqueta: 'Carta de presentación' },
  { valor: 'CONVENIO',           etiqueta: 'Convenio' },
  { valor: 'INFORME_FINAL',      etiqueta: 'Informe final' },
  { valor: 'OTRO',               etiqueta: 'Otro documento' },
]

const PanelDocumentos = ({ solicitudId, puedeSolicitar, onSolicitar, onCerrar }) => {
  const { success, error } = useNotification()
  const { data, refetch } = useFetch(() => getEstadoDocumentos(solicitudId), [solicitudId])
  const [pidiendo, setPidiendo] = useState(false)
  const [tipo, setTipo] = useState('INFORME_FINAL')
  const [nota, setNota] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEventosTiempoReal(['MENSAJE', 'MENSAJE_ACTUALIZADO'], ({ datos }) => {
    if (datos?.solicitudId === solicitudId) refetch()
  })

  const solicitar = async () => {
    setEnviando(true)
    try {
      await onSolicitar(tipo, nota.trim() || null)
      success('Documento solicitado: el estudiante recibió un aviso')
      setPidiendo(false)
      setNota('')
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo solicitar el documento')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <aside className="msj-panel" aria-label={t('Documentos de la práctica')}>
      <div className="msj-panel__cabecera">
        <h2>{t('Documentos de la práctica')}</h2>
        <Boton tamano="sm" variante="fantasma" icono={X} onClick={onCerrar} aria-label="Cerrar panel" />
      </div>

      <ul className="msj-checklist">
        {(data?.requeridos || []).map(r => (
          <li key={r.tipo} className={r.entregado ? 'msj-checklist__ok' : ''}>
            {r.entregado ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
            <span>{t(r.etiqueta)}</span>
            <span className="msj-checklist__estado">{t(r.entregado ? 'Entregado' : 'Falta')}</span>
          </li>
        ))}
      </ul>

      {data?.pendientes?.length > 0 && (
        <div className="msj-panel__seccion">
          <h3>{t('Pedidos sin entregar')}</h3>
          <ul className="msj-pendientes">
            {data.pendientes.map(p => (
              <li key={p.mensajeId}>
                <strong>{t(p.etiqueta)}</strong>
                <span>{p.solicitadoPor} · {formatDate(p.solicitadoEn)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {puedeSolicitar && (
        <Boton icono={FilePlus2} anchoCompleto onClick={() => setPidiendo(true)}>Solicitar documento</Boton>
      )}

      <Dialogo abierto={pidiendo} onCerrar={() => setPidiendo(false)} titulo="Solicitar documento" tamano="sm"
        descripcion="El estudiante recibe un aviso y un correo, y lo sube desde el mismo mensaje."
        pie={<>
          <Boton variante="secundario" onClick={() => setPidiendo(false)}>Cancelar</Boton>
          <Boton cargando={enviando} onClick={solicitar}>Solicitar</Boton>
        </>}>
        <div className="msj-form">
          <Campo como="select" etiqueta="Documento" value={tipo} onChange={e => setTipo(e.target.value)}>
            {TIPOS.map(o => <option key={o.valor} value={o.valor}>{t(o.etiqueta)}</option>)}
          </Campo>
          <Campo como="textarea" etiqueta="Indicaciones (opcional)" rows={3} maxLength={1000} value={nota}
            onChange={e => setNota(e.target.value)} placeholder="Ej.: con la firma del jefe de área" />
        </div>
      </Dialogo>
    </aside>
  )
}

export default PanelDocumentos
