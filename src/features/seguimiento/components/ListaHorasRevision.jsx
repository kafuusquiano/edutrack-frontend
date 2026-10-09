// Registros de horas con selección múltiple para aprobarlos o rechazarlos (empresa, supervisor, coordinación)
import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { revisarHoras } from '../../horas'
import { useNotification } from '../../../shared/context/NotificationContext'
import { formatDate } from '../../../shared/utils/formatDate'
import EstadoChip from './EstadoChip'
import '../../../shared/styles/estados.css'

const ListaHorasRevision = ({ registros, puedeRevisar, mostrarEstudiante = false, onCambio }) => {
  const { success, error } = useNotification()
  const [elegidos, setElegidos] = useState([])
  const [motivo, setMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)

  const pendientes = useMemo(() => registros.filter(r => r.estado === 'PENDIENTE'), [registros])
  const horasElegidas = registros.filter(r => elegidos.includes(r.id)).reduce((s, r) => s + r.horas, 0)

  const alternar = (id) => setElegidos(e => (e.includes(id) ? e.filter(x => x !== id) : [...e, id]))
  const todos = elegidos.length > 0 && elegidos.length === pendientes.length

  const revisar = async (estado) => {
    if (estado === 'RECHAZADO' && !motivo.trim()) { error('Indica el motivo del rechazo'); return }
    setEnviando(true)
    try {
      await revisarHoras(elegidos, estado, estado === 'RECHAZADO' ? motivo.trim() : null)
      success(estado === 'APROBADO' ? `${horasElegidas} horas aprobadas` : 'Horas rechazadas: se avisó al estudiante')
      setElegidos([])
      setMotivo('')
      onCambio?.()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo revisar')
    } finally {
      setEnviando(false)
    }
  }

  if (!registros.length) {
    return <div className="sg-vacio"><p className="sg-vacio__titulo">Sin registros de horas</p></div>
  }

  return (
    <div className="sg-horas">
      {puedeRevisar && pendientes.length > 0 && (
        <div className="sg-horas__barra">
          <label className="av-opcion">
            <input type="checkbox" checked={todos} onChange={() => setElegidos(todos ? [] : pendientes.map(r => r.id))} />
            <span>Seleccionar las {pendientes.length} pendientes</span>
          </label>
          {elegidos.length > 0 && (
            <div className="sg-horas__acciones">
              <input className="av-input" value={motivo} maxLength={500} onChange={e => setMotivo(e.target.value)}
                placeholder="Motivo (solo para rechazar)" aria-label="Motivo del rechazo" />
              <button type="button" className="com-btn com-btn--peligro com-btn--sm" disabled={enviando} onClick={() => revisar('RECHAZADO')}>
                <XCircle size={14} aria-hidden="true" /> Rechazar
              </button>
              <button type="button" className="com-btn com-btn--ok com-btn--sm" disabled={enviando} onClick={() => revisar('APROBADO')}>
                <CheckCircle2 size={14} aria-hidden="true" /> Aprobar {horasElegidas} h
              </button>
            </div>
          )}
        </div>
      )}
      <ul className="sg-horas__lista">
        {registros.map(r => (
          <li key={r.id} className={`sg-hora${elegidos.includes(r.id) ? ' sg-hora--elegida' : ''}`}>
            {puedeRevisar && (
              <input type="checkbox" disabled={r.estado !== 'PENDIENTE'} checked={elegidos.includes(r.id)}
                onChange={() => alternar(r.id)} aria-label={`Seleccionar registro del ${formatDate(r.fecha)}`} />
            )}
            <div className="sg-hora__cuerpo">
              <div className="sg-hora__fila">
                <strong>{formatDate(r.fecha)} · {r.horas} h</strong>
                {mostrarEstudiante && r.estudianteNombre && <span className="sg-meta">{r.estudianteNombre}</span>}
                <EstadoChip estado={r.estado} />
              </div>
              {r.descripcion && <p className="sg-hora__desc">{r.descripcion}</p>}
              {r.estado === 'RECHAZADO' && r.comentarioRevision && <p className="sg-hora__motivo">Motivo: {r.comentarioRevision}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ListaHorasRevision
