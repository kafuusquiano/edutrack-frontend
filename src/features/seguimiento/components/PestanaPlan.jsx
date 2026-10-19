// Plan de prácticas: lo redactan estudiante y empresa; la coordinación lo aprueba u observa
import { useEffect, useState } from 'react'
import { CheckCircle2, Pencil, Send } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { enviarPlan, getPlan, guardarPlan, revisarPlan } from '../api/seguimientoApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Aviso, Boton, Campo, EstadoError, EstadoVacio } from '../../../shared/ui'
import { formatDateTime } from '../../../shared/utils/formatDate'
import EstadoChip from './EstadoChip'
import './seguimiento.css'
import { t } from '../../../shared/i18n'

const VACIO = { objetivos: '', actividades: '', horario: '' }

const PestanaPlan = ({ practica, puedeRedactar }) => {
  const { success, error } = useNotification()
  const { data: plan, loading, error: errorCarga, refetch } = useFetch(() => getPlan(practica.id), [practica.id])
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

  if (errorCarga) return <EstadoError onReintentar={refetch}>{errorCarga}</EstadoError>
  if (loading) return <div className="seg-cargando" aria-label={t('Cargando el plan')} />

  const editable = plan ? plan.puedeEditar : puedeRedactar
  const mostrarFormulario = editable && (editando || !plan)

  if (mostrarFormulario) {
    return (
      <form className="seg-form" onSubmit={(e) => {
        e.preventDefault()
        ejecutar(() => guardarPlan(practica.id, form), 'Plan guardado como borrador')
      }}>
        {plan?.estado === 'OBSERVADO' && plan.observacion && (
          <Aviso tono="pendiente" titulo="Observación de la coordinación">{plan.observacion}</Aviso>
        )}
        <Campo como="textarea" etiqueta="Objetivos de la práctica" rows={4} maxLength={5000} requerido value={form.objetivos}
          onChange={e => setForm(f => ({ ...f, objetivos: e.target.value }))}
          placeholder="¿Qué aprenderá o logrará el estudiante? Ej.: desarrollar 3 servicios REST con pruebas" />
        <Campo como="textarea" etiqueta="Actividades principales" rows={4} maxLength={5000} requerido value={form.actividades}
          onChange={e => setForm(f => ({ ...f, actividades: e.target.value }))} placeholder="Tareas que realizará en el área" />
        <Campo etiqueta="Horario (opcional)" maxLength={500} value={form.horario}
          onChange={e => setForm(f => ({ ...f, horario: e.target.value }))} placeholder="Ej.: lunes a viernes de 9:00 a 13:00" />
        <div className="seg-acciones">
          {plan && <Boton variante="secundario" onClick={() => setEditando(false)}>Cancelar</Boton>}
          <Boton type="submit" cargando={guardando}>Guardar borrador</Boton>
        </div>
      </form>
    )
  }

  if (!plan) {
    return (
      <EstadoVacio titulo="Todavía no hay plan de prácticas">
        El estudiante y la empresa lo redactan; luego la coordinación lo aprueba.
      </EstadoVacio>
    )
  }

  return (
    <div className="seg-plan">
      <div className="seg-plan__cabecera">
        <EstadoChip estado={plan.estado} />
        <span className="seg-meta">{plan.actualizadoPor && `${t('Editado por {{quien}}', { quien: plan.actualizadoPor })} · `}{formatDateTime(plan.actualizadoEn)}</span>
      </div>
      {plan.observacion && (
        <Aviso tono={plan.estado === 'APROBADO' ? 'ok' : 'pendiente'} titulo={plan.revisadoPor}>{plan.observacion}</Aviso>
      )}
      <dl className="seg-datos">
        <div><dt>{t('Objetivos')}</dt><dd>{plan.objetivos}</dd></div>
        <div><dt>{t('Actividades')}</dt><dd>{plan.actividades}</dd></div>
        {plan.horario && <div><dt>{t('Horario')}</dt><dd>{plan.horario}</dd></div>}
      </dl>

      {plan.puedeEditar && (
        <div className="seg-acciones">
          <Boton variante="secundario" icono={Pencil} onClick={() => setEditando(true)}>Editar</Boton>
          <Boton icono={Send} cargando={guardando} onClick={() => ejecutar(() => enviarPlan(practica.id), 'Plan enviado a la coordinación')}>
            Enviar a revisión
          </Boton>
        </div>
      )}

      {plan.puedeRevisar && (
        <div className="seg-revision">
          <Campo como="textarea" rows={2} maxLength={1000} value={comentario} onChange={e => setComentario(e.target.value)}
            etiqueta={plan.estado === 'APROBADO' ? 'Pedir cambios (reabre el plan)' : 'Comentario'}
            ayuda={plan.estado === 'APROBADO' ? undefined : 'Obligatorio para observar; opcional al aprobar.'}
            placeholder="Qué debe corregirse o un comentario de aprobación" />
          <div className="seg-acciones">
            <Boton variante="secundario" disabled={!comentario.trim()} cargando={guardando}
              onClick={() => ejecutar(() => revisarPlan(practica.id, false, comentario), 'Plan observado: se avisó al estudiante y la empresa')}>
              Observar
            </Boton>
            {plan.estado === 'ENVIADO' && (
              <Boton icono={CheckCircle2} cargando={guardando}
                onClick={() => ejecutar(() => revisarPlan(practica.id, true, comentario), 'Plan aprobado')}>
                Aprobar plan
              </Boton>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PestanaPlan
