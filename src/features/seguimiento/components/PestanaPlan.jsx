// Plan de prácticas: lo redactan estudiante y empresa; la coordinación lo aprueba u observa
import { useEffect, useState } from 'react'
import { CheckCircle2, MessageSquareWarning, Send } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { enviarPlan, getPlan, guardarPlan, revisarPlan } from '../api/seguimientoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import Loader from '../../../shared/components/Loader/Loader'
import { formatDateTime } from '../../../shared/utils/formatDate'
import EstadoChip from './EstadoChip'
import '../../../shared/styles/estados.css'

const VACIO = { objetivos: '', actividades: '', horario: '' }

const PestanaPlan = ({ practica, puedeRedactar }) => {
  const { success, error } = useNotification()
  const { data: plan, loading, refetch } = useFetch(() => getPlan(practica.id), [practica.id])
  const [form, setForm] = useState(VACIO)
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [comentario, setComentario] = useState('')

  useEffect(() => {
    setForm(plan ? { objetivos: plan.objetivos, actividades: plan.actividades, horario: plan.horario || '' } : VACIO)
    setEditando(false)
  }, [plan])

  const ejecutar = async (accion, mensaje) => {
    setGuardando(true)
    try {
      await accion()
      success(mensaje)
      setComentario('')
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo completar la acción')
    } finally {
      setGuardando(false)
    }
  }

  if (loading) return <Loader />

  const editable = plan ? plan.puedeEditar : puedeRedactar
  const mostrarFormulario = editable && (editando || !plan)

  if (mostrarFormulario) {
    return (
      <form className="sg-form" onSubmit={(e) => {
        e.preventDefault()
        ejecutar(() => guardarPlan(practica.id, form), 'Plan guardado como borrador')
      }}>
        {plan?.estado === 'OBSERVADO' && plan.observacion && (
          <div className="sg-aviso sg-aviso--alerta">
            <MessageSquareWarning size={16} aria-hidden="true" />
            <div><strong>Observación de la coordinación:</strong> {plan.observacion}</div>
          </div>
        )}
        <label className="av-campo">
          <span className="av-campo__label">Objetivos de la práctica</span>
          <textarea className="av-input av-input--area" rows={4} maxLength={5000} required value={form.objetivos}
            onChange={e => setForm(f => ({ ...f, objetivos: e.target.value }))}
            placeholder="¿Qué aprenderá o logrará el estudiante? Ej: desarrollar 3 servicios REST con pruebas" />
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Actividades principales</span>
          <textarea className="av-input av-input--area" rows={4} maxLength={5000} required value={form.actividades}
            onChange={e => setForm(f => ({ ...f, actividades: e.target.value }))}
            placeholder="Tareas que realizará en el área" />
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Horario (opcional)</span>
          <input className="av-input" maxLength={500} value={form.horario}
            onChange={e => setForm(f => ({ ...f, horario: e.target.value }))} placeholder="Ej: lunes a viernes de 9:00 a 13:00" />
        </label>
        <div className="av-acciones">
          {plan && <button type="button" className="com-btn com-btn--sec" onClick={() => setEditando(false)}>Cancelar</button>}
          <button type="submit" className="com-btn com-btn--pri" disabled={guardando}>Guardar borrador</button>
        </div>
      </form>
    )
  }

  if (!plan) {
    return (
      <div className="sg-vacio">
        <p className="sg-vacio__titulo">Todavía no hay plan de prácticas</p>
        <p className="sg-vacio__sub">El estudiante y la empresa lo redactan; luego la coordinación lo aprueba.</p>
      </div>
    )
  }

  return (
    <div className="sg-plan">
      <div className="sg-plan__cabecera">
        <EstadoChip estado={plan.estado} />
        <span className="sg-meta">
          {plan.actualizadoPor && `Editado por ${plan.actualizadoPor} · `}{formatDateTime(plan.actualizadoEn)}
        </span>
      </div>
      {plan.observacion && (
        <div className={`sg-aviso ${plan.estado === 'APROBADO' ? 'sg-aviso--ok' : 'sg-aviso--alerta'}`}>
          {plan.estado === 'APROBADO' ? <CheckCircle2 size={16} aria-hidden="true" /> : <MessageSquareWarning size={16} aria-hidden="true" />}
          <div><strong>{plan.revisadoPor}:</strong> {plan.observacion}</div>
        </div>
      )}
      <section>
        <h4 className="sg-subtitulo">Objetivos</h4>
        <p className="av-texto">{plan.objetivos}</p>
      </section>
      <section>
        <h4 className="sg-subtitulo">Actividades</h4>
        <p className="av-texto">{plan.actividades}</p>
      </section>
      {plan.horario && (
        <section>
          <h4 className="sg-subtitulo">Horario</h4>
          <p className="av-texto">{plan.horario}</p>
        </section>
      )}

      {plan.puedeEditar && (
        <div className="av-acciones">
          <button type="button" className="com-btn com-btn--sec" onClick={() => setEditando(true)}>Editar</button>
          <button type="button" className="com-btn com-btn--pri" disabled={guardando}
            onClick={() => ejecutar(() => enviarPlan(practica.id), 'Plan enviado a la coordinación')}>
            <Send size={15} aria-hidden="true" /> Enviar a revisión
          </button>
        </div>
      )}

      {plan.puedeRevisar && (
        <div className="sg-revision">
          <label className="av-campo">
            <span className="av-campo__label">
              {plan.estado === 'APROBADO' ? 'Pedir cambios (reabre el plan)' : 'Comentario (obligatorio para observar)'}
            </span>
            <textarea className="av-input av-input--area" rows={2} maxLength={1000} value={comentario}
              onChange={e => setComentario(e.target.value)} placeholder="Qué debe corregirse o un comentario de aprobación" />
          </label>
          <div className="av-acciones">
            <button type="button" className="com-btn com-btn--peligro" disabled={guardando || !comentario.trim()}
              onClick={() => ejecutar(() => revisarPlan(practica.id, false, comentario), 'Plan observado: se avisó al estudiante y la empresa')}>
              Observar
            </button>
            {plan.estado === 'ENVIADO' && (
              <button type="button" className="com-btn com-btn--ok" disabled={guardando}
                onClick={() => ejecutar(() => revisarPlan(practica.id, true, comentario), 'Plan aprobado')}>
                <CheckCircle2 size={15} aria-hidden="true" /> Aprobar plan
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PestanaPlan
