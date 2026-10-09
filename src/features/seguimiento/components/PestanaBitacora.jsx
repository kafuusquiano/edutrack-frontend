// Bitácora: el estudiante escribe un informe por semana; la empresa o el supervisor lo revisan
import { useState } from 'react'
import { MessageSquareText, Plus } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { eliminarInforme, getInformes, guardarInforme, revisarInforme } from '../api/seguimientoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import Loader from '../../../shared/components/Loader/Loader'
import Modal from '../../../shared/components/Modal/Modal'
import { formatDate } from '../../../shared/utils/formatDate'
import EstadoChip from './EstadoChip'
import '../../../shared/styles/estados.css'

const hoy = () => new Date().toISOString().slice(0, 10)
const VACIO = { semana: '', actividades: '', aprendizajes: '', dificultades: '' }

const Informe = ({ informe, esEstudiante, puedeRevisar, activa, onEditar, onEliminar, onRevisar }) => {
  const [comentario, setComentario] = useState('')
  return (
    <article className="sg-informe">
      <div className="sg-informe__cabecera">
        <h4>Semana del {formatDate(informe.semanaInicio)} al {formatDate(informe.semanaFin)}</h4>
        <EstadoChip estado={informe.estado} texto={informe.estado === 'ENVIADO' ? 'Sin revisar' : undefined} />
      </div>
      <dl className="sg-informe__datos">
        <dt>Actividades</dt><dd>{informe.actividades}</dd>
        {informe.aprendizajes && <><dt>Aprendizajes</dt><dd>{informe.aprendizajes}</dd></>}
        {informe.dificultades && <><dt>Dificultades</dt><dd>{informe.dificultades}</dd></>}
      </dl>
      {informe.estado === 'REVISADO' && (
        <div className="sg-aviso sg-aviso--ok">
          <MessageSquareText size={16} aria-hidden="true" />
          <div><strong>{informe.revisadoPor}</strong>{informe.comentario ? `: ${informe.comentario}` : ' lo revisó.'}</div>
        </div>
      )}
      {esEstudiante && activa && informe.estado === 'ENVIADO' && (
        <div className="av-acciones">
          <button type="button" className="com-btn com-btn--sec com-btn--sm" onClick={() => onEliminar(informe)}>Eliminar</button>
          <button type="button" className="com-btn com-btn--sec com-btn--sm" onClick={() => onEditar(informe)}>Editar</button>
        </div>
      )}
      {puedeRevisar && informe.estado === 'ENVIADO' && (
        <div className="sg-revision sg-revision--compacta">
          <input className="av-input" maxLength={1000} value={comentario} onChange={e => setComentario(e.target.value)}
            placeholder="Comentario para el estudiante (opcional)" aria-label="Comentario" />
          <button type="button" className="com-btn com-btn--ok com-btn--sm" onClick={() => onRevisar(informe, comentario)}>
            Marcar revisado
          </button>
        </div>
      )}
    </article>
  )
}

const PestanaBitacora = ({ practica, esEstudiante, puedeRevisar }) => {
  const { success, error } = useNotification()
  const { data, loading, refetch } = useFetch(() => getInformes(practica.id), [practica.id])
  const [form, setForm] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const activa = ['APROBADA', 'EN_CURSO'].includes(practica.estado)

  const accion = async (fn, mensaje) => {
    try {
      await fn()
      success(mensaje)
      refetch()
      return true
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo completar la acción')
      return false
    }
  }

  const guardar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    const ok = await accion(() => guardarInforme(practica.id, form), 'Informe guardado: tu supervisor lo revisará')
    setGuardando(false)
    if (ok) setForm(null)
  }

  if (loading) return <Loader />
  const informes = data || []

  return (
    <div className="sg-bitacora">
      {esEstudiante && activa && (
        <button type="button" className="com-btn com-btn--pri sg-bitacora__nuevo" onClick={() => setForm({ ...VACIO, semana: hoy() })}>
          <Plus size={15} aria-hidden="true" /> Informe de la semana
        </button>
      )}
      {informes.length === 0 ? (
        <div className="sg-vacio">
          <p className="sg-vacio__titulo">Sin informes semanales</p>
          <p className="sg-vacio__sub">
            {esEstudiante ? 'Cuenta cada semana qué hiciste, qué aprendiste y qué dificultades tuviste.'
              : 'Aquí aparecerán los informes semanales del estudiante.'}
          </p>
        </div>
      ) : informes.map(i => (
        <Informe key={i.id} informe={i} esEstudiante={esEstudiante} puedeRevisar={puedeRevisar} activa={activa}
          onEditar={(inf) => setForm({ semana: inf.semanaInicio, actividades: inf.actividades,
            aprendizajes: inf.aprendizajes || '', dificultades: inf.dificultades || '' })}
          onEliminar={(inf) => window.confirm('¿Eliminar este informe?') && accion(() => eliminarInforme(inf.id), 'Informe eliminado')}
          onRevisar={(inf, comentario) => accion(() => revisarInforme(inf.id, comentario), 'Informe revisado')} />
      ))}

      <Modal isOpen={Boolean(form)} onClose={() => setForm(null)} title="Informe semanal" size="lg">
        {form && (
          <form className="sg-form" onSubmit={guardar}>
            <label className="av-campo av-campo--fecha">
              <span className="av-campo__label">Un día de la semana que informas</span>
              <input type="date" className="av-input" required value={form.semana} max={hoy()} min={practica.fechaInicio}
                onChange={e => setForm(f => ({ ...f, semana: e.target.value }))} />
            </label>
            <label className="av-campo">
              <span className="av-campo__label">¿Qué hiciste esta semana?</span>
              <textarea className="av-input av-input--area" rows={4} maxLength={4000} required value={form.actividades}
                onChange={e => setForm(f => ({ ...f, actividades: e.target.value }))} />
            </label>
            <label className="av-campo">
              <span className="av-campo__label">¿Qué aprendiste? (opcional)</span>
              <textarea className="av-input av-input--area" rows={2} maxLength={2000} value={form.aprendizajes}
                onChange={e => setForm(f => ({ ...f, aprendizajes: e.target.value }))} />
            </label>
            <label className="av-campo">
              <span className="av-campo__label">¿Tuviste dificultades? (opcional)</span>
              <textarea className="av-input av-input--area" rows={2} maxLength={2000} value={form.dificultades}
                onChange={e => setForm(f => ({ ...f, dificultades: e.target.value }))} />
            </label>
            <p className="msj-doc__ayuda">Si ya enviaste el informe de esa semana y no está revisado, se actualiza.</p>
            <div className="av-acciones">
              <button type="button" className="com-btn com-btn--sec" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="com-btn com-btn--pri" disabled={guardando}>{guardando ? 'Guardando…' : 'Enviar informe'}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

export default PestanaBitacora
