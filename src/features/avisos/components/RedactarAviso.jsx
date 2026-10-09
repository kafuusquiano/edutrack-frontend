// Formulario de un aviso nuevo: destinatarios según el rol, opciones y adjuntos
import { useMemo, useState } from 'react'
import { Search, Send } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { enviarAviso, getOpcionesAviso } from '../api/avisosApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { SelectorArchivos } from '../../comunicacion'
import Loader from '../../../shared/components/Loader/Loader'
import '../../../shared/styles/paneles.css'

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
  const { data: opciones, loading } = useFetch(getOpcionesAviso)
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

  if (loading) return <Loader text="Cargando destinatarios..." />
  if (!estudiantes.length) {
    return (
      <div className="av-vacio av-vacio--modal">
        <p className="av-vacio__titulo">Todavía no tienes estudiantes a quién escribir</p>
        <p className="av-vacio__sub">Cuando tengas practicantes con la práctica aprobada o en curso, aparecerán aquí.</p>
      </div>
    )
  }

  return (
    <form className="av-form" onSubmit={onSubmit}>
      <label className="av-campo">
        <span className="av-campo__label">Título</span>
        <input className="av-input" maxLength={150} value={form.titulo} required
          onChange={e => set('titulo', e.target.value)} placeholder="Ej: Entrega del informe parcial" />
      </label>

      <label className="av-campo">
        <span className="av-campo__label">Mensaje</span>
        <textarea className="av-input av-input--area" maxLength={MAX_CUERPO} rows={5} value={form.cuerpo} required
          onChange={e => set('cuerpo', e.target.value)} placeholder="Escribe el aviso…" />
        <span className="av-campo__ayuda">{form.cuerpo.length} / {MAX_CUERPO}</span>
      </label>

      <fieldset className="av-campo">
        <legend className="av-campo__label">Destinatarios</legend>
        <div className="av-alcances" role="radiogroup">
          {opciones.alcances.map(a => (
            <label key={a} className={`av-alcance${alcance === a ? ' av-alcance--activo' : ''}`}>
              <input type="radio" name="alcance" value={a} checked={alcance === a} onChange={() => set('alcance', a)} />
              {ETIQUETA_ALCANCE[a]}
            </label>
          ))}
        </div>

        {alcance === 'SELECCION' && (
          <div className="av-seleccion">
            <div className="av-buscar">
              <Search size={14} aria-hidden="true" />
              <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por nombre o carrera"
                aria-label="Buscar estudiantes" />
            </div>
            <ul className="av-estudiantes">
              {filtrados.map(e => (
                <li key={e.id}>
                  <label className="av-estudiante">
                    <input type="checkbox" checked={form.estudianteIds.includes(e.id)} onChange={() => alternar(e.id)} />
                    <span className="av-estudiante__nombre">{e.nombre}</span>
                    {e.carrera && <span className="av-estudiante__carrera">{e.carrera}</span>}
                  </label>
                </li>
              ))}
              {filtrados.length === 0 && <li className="av-estudiantes__vacio">Sin resultados</li>}
            </ul>
          </div>
        )}

        {alcance === 'CARRERA' && (
          <select className="av-input" value={form.carrera} onChange={e => set('carrera', e.target.value)} required>
            <option value="">Elige la carrera</option>
            {opciones.carreras.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}

        <p className="av-campo__ayuda">
          {cantidad > 0 ? `Llegará a ${cantidad} estudiante${cantidad === 1 ? '' : 's'}` : 'Elige a quién enviarlo'}
        </p>
      </fieldset>

      <div className="av-opciones">
        <label className="av-opcion">
          <input type="checkbox" checked={form.importante} onChange={e => set('importante', e.target.checked)} />
          <span><strong>Importante</strong> · también se envía por correo</span>
        </label>
        <label className="av-opcion">
          <input type="checkbox" checked={form.requiereAccion} onChange={e => set('requiereAccion', e.target.checked)} />
          <span><strong>Pide una acción</strong> · el estudiante la marca como hecha</span>
        </label>
        {form.requiereAccion && (
          <label className="av-campo av-campo--fecha">
            <span className="av-campo__label">Fecha límite (opcional)</span>
            <input type="date" className="av-input" min={hoy()} value={form.fechaLimite}
              onChange={e => set('fechaLimite', e.target.value)} />
          </label>
        )}
      </div>

      <SelectorArchivos archivos={archivos} onChange={setArchivos} disabled={enviando} />

      <div className="av-acciones">
        <button type="button" className="com-btn com-btn--sec" onClick={onCancelar} disabled={enviando}>Cancelar</button>
        <button type="submit" className="com-btn com-btn--pri" disabled={!valido || enviando}>
          <Send size={15} aria-hidden="true" />
          {enviando ? 'Enviando…' : 'Enviar aviso'}
        </button>
      </div>
    </form>
  )
}

export default RedactarAviso
