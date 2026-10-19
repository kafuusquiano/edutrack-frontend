// Formulario de un aviso nuevo: destinatarios según el rol (estudiantes y, para coordinación o empresa, también
// empresas o supervisores), opciones y adjuntos (también videos)
import { hoyISO } from '../../../shared/utils/formatDate'
import { useMemo, useState } from 'react'
import { Search, Send } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { enviarAviso, getOpcionesAviso } from '../api/avisosApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { SelectorArchivos } from '../../comunicacion'
import { Boton, Campo, EstadoError, EstadoVacio } from '../../../shared/ui'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import { detallePersona } from '../utils/etiquetas'
import './avisos.css'
import { t } from '../../../shared/i18n'

const ETIQUETA_ALCANCE = {
  SELECCION:    'Personas específicas',
  CARRERA:      'Una carrera',
  INSTITUCION:  'Todos los estudiantes',
  PRACTICANTES: 'Todos mis practicantes',
  EMPRESAS:     'Todas las empresas',
  SUPERVISORES: 'Todos los supervisores',
}

// Filtro de la lista de personas (solo si hay más de un tipo)
const GRUPOS = [
  { rol: '',                   etiqueta: 'Todos' },
  { rol: 'ESTUDIANTE',         etiqueta: 'Estudiantes' },
  { rol: 'EMPRESA',            etiqueta: 'Empresas' },
  { rol: 'SUPERVISOR_EMPRESA', etiqueta: 'Supervisores' },
]


const MAX_CUERPO = 5000
// Fecha local (no UTC): después de las 19:00 en Perú, la UTC ya es mañana y no dejaba elegir hoy
const hoy = hoyISO

const RedactarAviso = ({ onEnviado, onCancelar }) => {
  const { success, error } = useNotification()
  const { user } = useAuthContext()
  const [grupo, setGrupo] = useState('')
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
  const personas = opciones?.personas || []
  const deRol = (rol) => personas.filter(p => p.rol === rol)
  const grupos = GRUPOS.filter(g => !g.rol || deRol(g.rol).length > 0)

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return personas.filter(p => (!grupo || p.rol === grupo)
      && (!q || `${p.nombre} ${p.carrera || ''} ${p.empresa || ''}`.toLowerCase().includes(q)))
  }, [personas, busqueda, grupo])

  const cantidad = useMemo(() => {
    if (alcance === 'SELECCION') return form.estudianteIds.length
    if (alcance === 'CARRERA') return deRol('ESTUDIANTE').filter(e => e.carrera === form.carrera).length
    if (alcance === 'EMPRESAS') return deRol('EMPRESA').length
    if (alcance === 'SUPERVISORES') return deRol('SUPERVISOR_EMPRESA').length
    return deRol('ESTUDIANTE').length
  }, [alcance, form.estudianteIds, form.carrera, personas]) // eslint-disable-line react-hooks/exhaustive-deps

  const etiquetaAlcance = (a) => (a === 'SUPERVISORES' && user?.rol === ROLES.EMPRESA ? 'Mis supervisores' : ETIQUETA_ALCANCE[a])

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
      success(t('Aviso enviado a {{count}} personas', { count: cantidad }))
      onEnviado()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo enviar el aviso')
    } finally {
      setEnviando(false)
    }
  }

  if (errorCarga) return <EstadoError onReintentar={refetch}>{errorCarga}</EstadoError>
  if (loading) return <div className="avs-cargando" role="status" aria-label={t('Cargando destinatarios')} />
  if (!personas.length) {
    return (
      <EstadoVacio titulo="Todavía no tienes a quién escribir">
        Cuando tengas practicantes con la práctica aprobada o en curso (o supervisores en tu empresa), aparecerán aquí.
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
        <legend className="avs-fieldset__titulo">{t('Destinatarios')}</legend>
        <p className={`avs-alcance__total${cantidad > 0 ? '' : ' es-cero'}`}>
          {cantidad > 0 ? t('Llegará a {{count}} personas', { count: cantidad }) : t('Elige a quién enviarlo')}
        </p>
        <div className="avs-alcances" role="radiogroup" aria-label={t('A quién se envía')}>
          {opciones.alcances.map(a => (
            <label key={a} className={`avs-alcance${alcance === a ? ' es-activo' : ''}`}>
              <input type="radio" name="alcance" value={a} checked={alcance === a} onChange={() => set('alcance', a)} />
              {t(etiquetaAlcance(a))}
            </label>
          ))}
        </div>

        {alcance === 'SELECCION' && (
          <div className="avs-seleccion">
            <label className="avs-buscar">
              <Search size={16} aria-hidden="true" />
              <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder={t('Buscar por nombre, carrera o empresa')} aria-label={t('Buscar personas')} />
            </label>
            {grupos.length > 2 && (
              <div className="avs-grupos" role="group" aria-label={t('Mostrar')}>
                {grupos.map(g => (
                  <button key={g.rol || 'todos'} type="button" className={`avs-filtro${grupo === g.rol ? ' es-activo' : ''}`}
                    aria-pressed={grupo === g.rol} onClick={() => setGrupo(g.rol)}>{t(g.etiqueta)}</button>
                ))}
              </div>
            )}
            <ul className="avs-estudiantes">
              {filtrados.map(e => (
                <li key={e.id}>
                  <label className="avs-estudiante">
                    <input type="checkbox" checked={form.estudianteIds.includes(e.id)} onChange={() => alternar(e.id)} />
                    <span className="avs-estudiante__nombre">{e.nombre}</span>
                    <span className="avs-estudiante__carrera">{detallePersona(e)}</span>
                  </label>
                </li>
              ))}
              {filtrados.length === 0 && <li className="avs-estudiantes__vacio">{t('Sin resultados')}</li>}
            </ul>
          </div>
        )}

        {alcance === 'CARRERA' && (
          <Campo como="select" etiqueta="Carrera" value={form.carrera} onChange={e => set('carrera', e.target.value)} requerido>
            <option value="">{t('Elige la carrera')}</option>
            {opciones.carreras.map(c => <option key={c} value={c}>{c}</option>)}
          </Campo>
        )}

      </fieldset>

      <div className="avs-opciones">
        <label className="avs-opcion">
          <input type="checkbox" checked={form.importante} onChange={e => set('importante', e.target.checked)} />
          <span><strong>{t('Importante')}</strong> · {t('también se envía por correo')}</span>
        </label>
        <label className="avs-opcion">
          <input type="checkbox" checked={form.requiereAccion} onChange={e => set('requiereAccion', e.target.checked)} />
          <span><strong>{t('Pide una acción')}</strong> · {t('quien lo recibe la marca como hecha')}</span>
        </label>
        {form.requiereAccion && (
          <Campo type="date" etiqueta="Fecha límite (opcional)" min={hoy()} value={form.fechaLimite}
            onChange={e => set('fechaLimite', e.target.value)} className="avs-fecha" />
        )}
      </div>

      <SelectorArchivos archivos={archivos} onChange={setArchivos} disabled={enviando} conVideo />

      <div className="avs-acciones">
        <Boton variante="secundario" onClick={onCancelar} disabled={enviando}>Cancelar</Boton>
        <Boton type="submit" icono={Send} cargando={enviando} disabled={!valido}>Enviar aviso</Boton>
      </div>
    </form>
  )
}

export default RedactarAviso
