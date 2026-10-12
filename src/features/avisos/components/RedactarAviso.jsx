// Formulario de un aviso nuevo: destinatarios según el rol, opciones y adjuntos
import { useMemo, useState } from 'react'
import { Search, Send } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { enviarAviso, getOpcionesAviso } from '../api/avisosApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { SelectorArchivos } from '../../comunicacion'
import { Boton, Campo, EstadoError, EstadoVacio } from '../../../shared/ui'
import './avisos.css'

const ETIQUETA_ALCANCE = {
  SELECCION:    'Estudiantes específicos',
  CARRERA:      'Una carrera',
  INSTITUCION:  'Todos los estudiantes',
  PRACTICANTES: 'Todos mis practicantes',
}

const MAX_CUERPO = 5000
const hoy = () => new Date().toISOString().slice(0, 10)

const RedactarAviso = ({ onEnviado, onCancelar }) => {
  const { success, error } = useNotification()
  const { data: opciones, loading, error: errorCarga, refetch } = useFetch(getOpcionesAviso, [], { silencioso: true })
  const [enviando, setEnviando] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [archivos, setArchivos] = useState([])
  const [form, setForm] = useState({
    titulo: '', cuerpo: '', alcance: '', estudianteIds: [], carrera: '',
    importante: false, requiereAccion: false, fechaLimite: '',
  })

  const set = (campo, valor) => setForm(f => ({ ...f, [campo]: valor }))
  const alcance = form.alcance || opciones?.alcances?.[0] || ''
  const estudiantes = opciones?.estudiantes || []

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return q ? estudiantes.filter(e => `${e.nombre} ${e.carrera || ''}`.toLowerCase().includes(q)) : estudiantes
  }, [estudiantes, busqueda])

  const cantidad = useMemo(() => {
    if (alcance === 'SELECCION') return form.estudianteIds.length
    if (alcance === 'CARRERA') return estudiantes.filter(e => e.carrera === form.carrera).length
    return estudiantes.length
  }, [alcance, form.estudianteIds, form.carrera, estudiantes])

  const alternar = (id) => set('estudianteIds',
    form.estudianteIds.includes(id) ? form.estudianteIds.filter(x => x !== id) : [...form.estudianteIds, id])

  const valido = form.titulo.trim() && form.cuerpo.trim() && cantidad > 0

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!valido || enviando) return
    setEnviando(true)
    try {
      await enviarAviso({
        titulo: form.titulo.trim(),
        cuerpo: form.cuerpo.trim(),
        alcance,
        estudianteIds: alcance === 'SELECCION' ? form.estudianteIds : null,
        carrera: alcance === 'CARRERA' ? form.carrera : null,
        importante: form.importante,
        requiereAccion: form.requiereAccion,
        fechaLimite: form.requiereAccion && form.fechaLimite ? form.fechaLimite : null,
      }, archivos)
      success(`Aviso enviado a ${cantidad} estudiante${cantidad === 1 ? '' : 's'}`)
      onEnviado()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar el aviso')
    } finally {
      setEnviando(false)
    }
  }

  if (errorCarga) return <EstadoError onReintentar={refetch}>{errorCarga}</EstadoError>
  if (loading) return <div className="avs-cargando" role="status" aria-label="Cargando destinatarios" />
  if (!estudiantes.length) {
    return (
      <EstadoVacio titulo="Todavía no tienes estudiantes a quién escribir">
        Cuando tengas practicantes con la práctica aprobada o en curso, aparecerán aquí.
      </EstadoVacio>
    )
  }

  return (
    <form className="avs-form" onSubmit={onSubmit}>
      <Campo etiqueta="Título" maxLength={150} value={form.titulo} requerido
        onChange={e => set('titulo', e.target.value)} placeholder="Ej.: Entrega del informe parcial" />
      <Campo como="textarea" etiqueta="Mensaje" maxLength={MAX_CUERPO} rows={5} value={form.cuerpo} requerido
        onChange={e => set('cuerpo', e.target.value)} placeholder="Escribe el aviso…" ayuda={`${form.cuerpo.length} / ${MAX_CUERPO}`} />

      <fieldset className="avs-fieldset">
        <legend className="avs-fieldset__titulo">Destinatarios</legend>
        <p className={`avs-alcance__total${cantidad > 0 ? '' : ' es-cero'}`}>
          {cantidad > 0 ? `Llegará a ${cantidad} estudiante${cantidad === 1 ? '' : 's'}` : 'Elige a quién enviarlo'}
        </p>
        <div className="avs-alcances" role="radiogroup" aria-label="A quién se envía">
          {opciones.alcances.map(a => (
            <label key={a} className={`avs-alcance${alcance === a ? ' es-activo' : ''}`}>
              <input type="radio" name="alcance" value={a} checked={alcance === a} onChange={() => set('alcance', a)} />
              {ETIQUETA_ALCANCE[a]}
            </label>
          ))}
        </div>

        {alcance === 'SELECCION' && (
          <div className="avs-seleccion">
            <label className="avs-buscar">
              <Search size={16} aria-hidden="true" />
              <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por nombre o carrera" aria-label="Buscar estudiantes" />
            </label>
            <ul className="avs-estudiantes">
              {filtrados.map(e => (
                <li key={e.id}>
                  <label className="avs-estudiante">
                    <input type="checkbox" checked={form.estudianteIds.includes(e.id)} onChange={() => alternar(e.id)} />
                    <span className="avs-estudiante__nombre">{e.nombre}</span>
                    {e.carrera && <span className="avs-estudiante__carrera">{e.carrera}</span>}
                  </label>
                </li>
              ))}
              {filtrados.length === 0 && <li className="avs-estudiantes__vacio">Sin resultados</li>}
            </ul>
          </div>
        )}

        {alcance === 'CARRERA' && (
          <Campo como="select" etiqueta="Carrera" value={form.carrera} onChange={e => set('carrera', e.target.value)} requerido>
            <option value="">Elige la carrera</option>
            {opciones.carreras.map(c => <option key={c} value={c}>{c}</option>)}
          </Campo>
        )}

      </fieldset>

      <div className="avs-opciones">
        <label className="avs-opcion">
          <input type="checkbox" checked={form.importante} onChange={e => set('importante', e.target.checked)} />
          <span><strong>Importante</strong> · también se envía por correo</span>
        </label>
        <label className="avs-opcion">
          <input type="checkbox" checked={form.requiereAccion} onChange={e => set('requiereAccion', e.target.checked)} />
          <span><strong>Pide una acción</strong> · el estudiante la marca como hecha</span>
        </label>
        {form.requiereAccion && (
          <Campo type="date" etiqueta="Fecha límite (opcional)" min={hoy()} value={form.fechaLimite}
            onChange={e => set('fechaLimite', e.target.value)} className="avs-fecha" />
        )}
      </div>

      <SelectorArchivos archivos={archivos} onChange={setArchivos} disabled={enviando} />

      <div className="avs-acciones">
        <Boton variante="secundario" onClick={onCancelar} disabled={enviando}>Cancelar</Boton>
        <Boton type="submit" icono={Send} cargando={enviando} disabled={!valido}>Enviar aviso</Boton>
      </div>
    </form>
  )
}

export default RedactarAviso
