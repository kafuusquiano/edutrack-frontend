// Constancia: descarga del PDF, enlace de verificación y anulación (coordinación)
import { useState } from 'react'
import { Award, Copy, Download, ExternalLink, ShieldX } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { anularConstancia, getConstancia, getConstanciaPdf } from '../api/seguimientoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import Loader from '../../../shared/components/Loader/Loader'
import Modal from '../../../shared/components/Modal/Modal'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import '../../../shared/styles/estados.css'

const PestanaConstancia = ({ practica, esCoordinacion }) => {
  const { success, error } = useNotification()
  const finalizada = practica.estado === 'FINALIZADA'
  const { data: c, loading, refetch } = useFetch(
    () => (finalizada ? getConstancia(practica.id) : Promise.resolve({ data: { data: null } })), [practica.id, finalizada])
  const [anulando, setAnulando] = useState(false)
  const [motivo, setMotivo] = useState('')

  if (!finalizada) {
    return (
      <div className="sg-vacio">
        <Award size={32} strokeWidth={1.5} aria-hidden="true" />
        <p className="sg-vacio__titulo">La constancia se emite al finalizar la práctica</p>
        <p className="sg-vacio__sub">
          Requisito: completar las horas exigidas por la institución, aprobadas por la empresa o el supervisor.
          Después, la empresa finaliza la práctica y la constancia queda disponible aquí.
        </p>
      </div>
    )
  }
  if (loading) return <Loader />
  if (!c) return null

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(c.urlVerificacion)
      success('Enlace de verificación copiado')
    } catch {
      error('No se pudo copiar el enlace')
    }
  }

  const anular = async () => {
    try {
      await anularConstancia(practica.id, motivo.trim())
      success('Constancia anulada')
      setAnulando(false)
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo anular')
    }
  }

  return (
    <div className="sg-constancia">
      <div className={`sg-constancia__tarjeta${c.valida ? '' : ' sg-constancia__tarjeta--anulada'}`}>
        <Award size={30} aria-hidden="true" />
        <div>
          <p className="sg-constancia__titulo">{c.valida ? 'Constancia de prácticas emitida' : 'Constancia anulada'}</p>
          <p className="sg-meta">Emitida el {formatDateTime(c.emitidaEn)} · Código <code>{c.codigo}</code></p>
          {!c.valida && <p className="sg-hora__motivo">Motivo: {c.motivoAnulacion}</p>}
        </div>
      </div>

      <dl className="sg-constancia__datos">
        <div><dt>Horas validadas</dt><dd>{c.horasAprobadas}</dd></div>
        <div><dt>Periodo</dt><dd>{formatDate(c.fechaInicio)} — {formatDate(c.fechaFin)}</dd></div>
        <div><dt>Empresa</dt><dd>{c.empresaNombre}</dd></div>
        {c.supervisorNombre && <div><dt>Supervisor</dt><dd>{c.supervisorNombre}</dd></div>}
        {c.promedioEvaluacion != null && <div><dt>Evaluación de la empresa</dt><dd>{c.promedioEvaluacion} de 5</dd></div>}
      </dl>

      {c.valida && (
        <div className="sg-constancia__acciones">
          <button type="button" className="com-btn com-btn--pri"
            onClick={() => abrirArchivo(() => getConstanciaPdf(practica.id)).catch(() => error('No se pudo abrir la constancia'))}>
            <Download size={15} aria-hidden="true" /> Descargar PDF
          </button>
          <button type="button" className="com-btn com-btn--sec" onClick={copiar}>
            <Copy size={15} aria-hidden="true" /> Copiar enlace de verificación
          </button>
          <a className="com-btn com-btn--sec" href={c.urlVerificacion} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={15} aria-hidden="true" /> Ver verificación pública
          </a>
          {esCoordinacion && (
            <button type="button" className="com-btn com-btn--peligro" onClick={() => setAnulando(true)}>
              <ShieldX size={15} aria-hidden="true" /> Anular
            </button>
          )}
        </div>
      )}

      <Modal isOpen={anulando} onClose={() => setAnulando(false)} title="Anular constancia" size="sm">
        <p className="av-confirmar">
          La verificación pública mostrará que la constancia fue anulada y ya no se podrá descargar. No se puede deshacer.
        </p>
        <label className="av-campo">
          <span className="av-campo__label">Motivo</span>
          <textarea className="av-input av-input--area" rows={2} maxLength={500} value={motivo} onChange={e => setMotivo(e.target.value)} />
        </label>
        <div className="av-acciones">
          <button type="button" className="com-btn com-btn--sec" onClick={() => setAnulando(false)}>Cancelar</button>
          <button type="button" className="com-btn com-btn--peligro" disabled={!motivo.trim()} onClick={anular}>Anular constancia</button>
        </div>
      </Modal>
    </div>
  )
}

export default PestanaConstancia
