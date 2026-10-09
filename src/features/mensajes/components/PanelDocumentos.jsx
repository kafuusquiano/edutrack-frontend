// Panel derecho: documentos obligatorios de la práctica, pedidos pendientes y "Solicitar documento"
import { useState } from 'react'
import { CheckCircle2, Circle, FilePlus2, X } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { getEstadoDocumentos } from '../api/mensajesApi'
import { useEventosTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import Modal from '../../../shared/components/Modal/Modal'
import { formatDate } from '../../../shared/utils/formatDate'
import './mensajes.css'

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
    <aside className="msj-panel" aria-label="Documentos de la práctica">
      <div className="msj-panel__cabecera">
        <h3>Documentos de la práctica</h3>
        <button type="button" className="msj-panel__cerrar" onClick={onCerrar} aria-label="Cerrar panel"><X size={16} /></button>
      </div>

      <ul className="msj-checklist">
        {(data?.requeridos || []).map(r => (
          <li key={r.tipo} className={r.entregado ? 'msj-checklist__ok' : ''}>
            {r.entregado ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
            <span>{r.etiqueta}</span>
            <span className="msj-checklist__estado">{r.entregado ? 'Entregado' : 'Falta'}</span>
          </li>
        ))}
      </ul>

      {data?.pendientes?.length > 0 && (
        <div className="msj-panel__seccion">
          <h4>Pedidos sin entregar</h4>
          <ul className="msj-pendientes">
            {data.pendientes.map(p => (
              <li key={p.mensajeId}>
                <strong>{p.etiqueta}</strong>
                <span>{p.solicitadoPor} · {formatDate(p.solicitadoEn)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {puedeSolicitar && (
        <button type="button" className="com-btn com-btn--pri msj-panel__boton" onClick={() => setPidiendo(true)}>
          <FilePlus2 size={15} aria-hidden="true" /> Solicitar documento
        </button>
      )}

      <Modal isOpen={pidiendo} onClose={() => setPidiendo(false)} title="Solicitar documento" size="sm">
        <div className="av-form">
          <label className="av-campo">
            <span className="av-campo__label">Documento</span>
            <select className="av-input" value={tipo} onChange={e => setTipo(e.target.value)}>
              {TIPOS.map(t => <option key={t.valor} value={t.valor}>{t.etiqueta}</option>)}
            </select>
          </label>
          <label className="av-campo">
            <span className="av-campo__label">Indicaciones (opcional)</span>
            <textarea className="av-input av-input--area" rows={3} maxLength={1000} value={nota}
              onChange={e => setNota(e.target.value)} placeholder="Ej: con la firma del jefe de área" />
          </label>
          <p className="msj-doc__ayuda">El estudiante recibe un aviso y un correo, y lo sube desde el mismo mensaje.</p>
          <div className="av-acciones">
            <button type="button" className="com-btn com-btn--sec" onClick={() => setPidiendo(false)}>Cancelar</button>
            <button type="button" className="com-btn com-btn--pri" onClick={solicitar} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Solicitar'}
            </button>
          </div>
        </div>
      </Modal>
    </aside>
  )
}

export default PanelDocumentos
