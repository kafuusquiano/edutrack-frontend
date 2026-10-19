// Registros de horas con selección múltiple para aprobarlos o rechazarlos (empresa, supervisor, coordinación)
import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { revisarHoras } from '../../horas'
import { useNotification } from '../../../shared/context/NotificationContext'
import { formatDate } from '../../../shared/utils/formatDate'
import { Boton, Campo, EstadoVacio } from '../../../shared/ui'
import EstadoChip from './EstadoChip'
import './seguimiento.css'
import { t } from '../../../shared/i18n'

const ListaHorasRevision = ({ registros, puedeRevisar, mostrarEstudiante = false, onCambio }) => {
  const { success, error } = useNotification()
  const [elegidos, setElegidos] = useState([])
  const [motivo, setMotivo] = useState('')
  const [errorMotivo, setErrorMotivo] = useState('')
  const [enviando, setEnviando] = useState(null)   // 'APROBADO' | 'RECHAZADO' mientras se envía

  const pendientes = useMemo(() => registros.filter(r => r.estado === 'PENDIENTE'), [registros])
  const horasElegidas = registros.filter(r => elegidos.includes(r.id)).reduce((s, r) => s + r.horas, 0)

  // Cambiar la selección borra el aviso del motivo: se valida de nuevo al rechazar
  const elegir = (lista) => { setElegidos(lista); setErrorMotivo('') }
  const alternar = (id) => elegir(elegidos.includes(id) ? elegidos.filter(x => x !== id) : [...elegidos, id])
  const todos = elegidos.length > 0 && elegidos.length === pendientes.length

  const revisar = async (estado) => {
    if (estado === 'RECHAZADO' && !motivo.trim()) { setErrorMotivo('Escribe el motivo: el estudiante lo verá para corregir.'); return }
    if (enviando) return
    setEnviando(estado)
    try {
      await revisarHoras(elegidos, estado, estado === 'RECHAZADO' ? motivo.trim() : null)
      success(estado === 'APROBADO' ? t('{{horas}} horas aprobadas', { horas: horasElegidas }) : 'Horas rechazadas: se avisó al estudiante')
      setElegidos([])
      setMotivo('')
      onCambio?.()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo revisar')
    } finally {
      setEnviando(null)
    }
  }

  if (!registros.length) return <EstadoVacio titulo="Sin registros de horas">Aquí aparecerán los registros del estudiante.</EstadoVacio>

  return (
    <div className="seg-horas">
      {puedeRevisar && pendientes.length > 0 && (
        <div className="seg-horas__barra">
          <label className="seg-check">
            <input type="checkbox" checked={todos} onChange={() => elegir(todos ? [] : pendientes.map(r => r.id))} />
            <span>{pendientes.length === 1 ? t('Seleccionar la pendiente') : t('Seleccionar las {{n}} pendientes', { n: pendientes.length })}</span>
          </label>
          {elegidos.length > 0 && (
            <div className="seg-horas__acciones">
              <Campo className="seg-horas__motivo" value={motivo} maxLength={500} placeholder="Motivo (solo para rechazar)"
                aria-label="Motivo del rechazo" error={errorMotivo}
                onChange={e => { setMotivo(e.target.value); if (errorMotivo) setErrorMotivo('') }} />
              <Boton variante="secundario" icono={XCircle} cargando={enviando === 'RECHAZADO'} disabled={enviando === 'APROBADO'} onClick={() => revisar('RECHAZADO')}>Rechazar</Boton>
              <Boton icono={CheckCircle2} cargando={enviando === 'APROBADO'} disabled={enviando === 'RECHAZADO'} onClick={() => revisar('APROBADO')}>{t('Aprobar {{horas}} h', { horas: horasElegidas })}</Boton>
            </div>
          )}
        </div>
      )}
      <ul className="seg-horas__lista">
        {registros.map(r => (
          <li key={r.id} className={`seg-hora${elegidos.includes(r.id) ? ' es-elegida' : ''}`}>
            {/* Casilla solo en lo que se puede revisar; el espacio se reserva para que las filas alineen */}
            {puedeRevisar && pendientes.length > 0 && (r.estado === 'PENDIENTE'
              ? <input type="checkbox" className="seg-hora__check" checked={elegidos.includes(r.id)}
                  onChange={() => alternar(r.id)} aria-label={t('Seleccionar registro del {{fecha}}', { fecha: formatDate(r.fecha) })} />
              : <span className="seg-hora__check seg-hora__check--hueco" aria-hidden="true" />)}
            <div className="seg-hora__cuerpo">
              <div className="seg-hora__fila">
                <strong className="seg-hora__fecha">{formatDate(r.fecha)}</strong>
                {mostrarEstudiante && r.estudianteNombre && <span className="seg-meta">{r.estudianteNombre}</span>}
                <EstadoChip estado={r.estado} />
                <span className="seg-hora__horas">{r.horas} h</span>
              </div>
              {r.descripcion && <p className="seg-hora__desc">{r.descripcion}</p>}
              {r.estado === 'RECHAZADO' && r.comentarioRevision && <p className="seg-hora__motivo">{t('Motivo: {{motivo}}', { motivo: r.comentarioRevision })}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ListaHorasRevision
