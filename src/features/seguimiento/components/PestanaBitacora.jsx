// Bitácora: el estudiante escribe un informe por semana; la empresa o el supervisor lo revisan
import { useState } from 'react'
import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { eliminarInforme, getInformes, guardarInforme, revisarInforme } from '../api/seguimientoApi'
import { hoyLocal } from '../../horas'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Aviso, Boton, Campo, Dialogo, EstadoError, EstadoVacio, ModalConfirmacion } from '../../../shared/ui'
import { formatDate } from '../../../shared/utils/formatDate'
import EstadoChip from './EstadoChip'
import './seguimiento.css'
import { t } from '../../../shared/i18n'

const VACIO = { semana: '', actividades: '', aprendizajes: '', dificultades: '' }

const Informe = ({ informe, esEstudiante, puedeRevisar, activa, onEditar, onEliminar, onRevisar }) => {
  const [comentario, setComentario] = useState('')
  const [revisando, setRevisando] = useState(false)
  return (
    <article className="seg-informe">
      <div className="seg-informe__cabecera">
        <h4>{t('Semana del {{desde}} al {{hasta}}', { desde: formatDate(informe.semanaInicio), hasta: formatDate(informe.semanaFin) })}</h4>
        <EstadoChip estado={informe.estado} texto={informe.estado === 'ENVIADO' ? 'Sin revisar' : undefined} />
      </div>
      <dl className="seg-datos">
        <div><dt>{t('Actividades')}</dt><dd>{informe.actividades}</dd></div>
        {informe.aprendizajes && <div><dt>{t('Aprendizajes')}</dt><dd>{informe.aprendizajes}</dd></div>}
        {informe.dificultades && <div><dt>{t('Dificultades')}</dt><dd>{informe.dificultades}</dd></div>}
      </dl>
      {informe.estado === 'REVISADO' && (
        <Aviso tono="ok" titulo={informe.revisadoPor}>{informe.comentario || 'Lo revisó.'}</Aviso>
      )}
      {esEstudiante && activa && informe.estado === 'ENVIADO' && (
        <div className="seg-acciones">
          <Boton tamano="sm" variante="secundario" icono={Pencil} onClick={() => onEditar(informe)}>Editar</Boton>
          <Boton tamano="sm" variante="fantasma" icono={Trash2} onClick={() => onEliminar(informe)}>Eliminar</Boton>
        </div>
      )}
      {puedeRevisar && informe.estado === 'ENVIADO' && (
        <div className="seg-revision seg-revision--compacta">
          <Campo className="seg-revision__campo" maxLength={1000} value={comentario} onChange={e => setComentario(e.target.value)}
            placeholder="Comentario para el estudiante (opcional)" aria-label="Comentario para el estudiante" />
          <Boton icono={Check} cargando={revisando}
            onClick={async () => { setRevisando(true); try { await onRevisar(informe, comentario) } finally { setRevisando(false) } }}>
            Marcar revisado
          </Boton>
        </div>
      )}
    </article>
  )
}

const PestanaBitacora = ({ practica, esEstudiante, puedeRevisar }) => {
  const { success, error } = useNotification()
  const { data, loading, error: errorCarga, refetch } = useFetch(() => getInformes(practica.id), [practica.id])
  const [form, setForm] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)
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

  if (errorCarga) return <EstadoError onReintentar={refetch}>{errorCarga}</EstadoError>
  if (loading) return <div className="seg-cargando" aria-label={t('Cargando la bitácora')} />
  const informes = data || []

  return (
    <div className="seg-bitacora">
      {esEstudiante && activa && (
        <div><Boton icono={Plus} onClick={() => setForm({ ...VACIO, semana: hoyLocal() })}>Informe de la semana</Boton></div>
      )}
      {informes.length === 0 ? (
        <EstadoVacio titulo="Sin informes semanales">
          {esEstudiante ? 'Cuenta cada semana qué hiciste, qué aprendiste y qué dificultades tuviste.'
            : 'Aquí aparecerán los informes semanales del estudiante.'}
        </EstadoVacio>
      ) : informes.map(i => (
        <Informe key={i.id} informe={i} esEstudiante={esEstudiante} puedeRevisar={puedeRevisar} activa={activa}
          onEditar={(inf) => setForm({ semana: inf.semanaInicio, actividades: inf.actividades,
            aprendizajes: inf.aprendizajes || '', dificultades: inf.dificultades || '' })}
          onEliminar={setPorEliminar}
          onRevisar={(inf, comentario) => accion(() => revisarInforme(inf.id, comentario), 'Informe revisado')} />
      ))}

      <Dialogo abierto={Boolean(form)} onCerrar={() => setForm(null)} titulo="Informe semanal" tamano="lg"
        descripcion="Si ya enviaste el informe de esa semana y no está revisado, se actualiza."
        pie={<>
          <Boton variante="secundario" onClick={() => setForm(null)}>Cancelar</Boton>
          <Boton type="submit" form="seg-informe" cargando={guardando}>Enviar informe</Boton>
        </>}>
        {form && (
          <form id="seg-informe" className="seg-form" onSubmit={guardar}>
            <Campo type="date" etiqueta="Un día de la semana que informas" requerido value={form.semana} max={hoyLocal()} min={practica.fechaInicio}
              onChange={e => setForm(f => ({ ...f, semana: e.target.value }))} />
            <Campo como="textarea" etiqueta="¿Qué hiciste esta semana?" rows={4} maxLength={4000} requerido value={form.actividades}
              onChange={e => setForm(f => ({ ...f, actividades: e.target.value }))} />
            <Campo como="textarea" etiqueta="¿Qué aprendiste? (opcional)" rows={2} maxLength={2000} value={form.aprendizajes}
              onChange={e => setForm(f => ({ ...f, aprendizajes: e.target.value }))} />
            <Campo como="textarea" etiqueta="¿Tuviste dificultades? (opcional)" rows={2} maxLength={2000} value={form.dificultades}
              onChange={e => setForm(f => ({ ...f, dificultades: e.target.value }))} />
          </form>
        )}
      </Dialogo>

      <ModalConfirmacion abierto={!!porEliminar} onCerrar={() => setPorEliminar(null)} peligro
        titulo="Eliminar informe semanal" textoConfirmar="Eliminar"
        mensaje={porEliminar ? t('Se eliminará el informe de la semana del {{fecha}}.', { fecha: formatDate(porEliminar.semanaInicio) }) : ''}
        onConfirmar={async () => { await eliminarInforme(porEliminar.id); success('Informe eliminado'); setPorEliminar(null); refetch() }} />
    </div>
  )
}

export default PestanaBitacora
