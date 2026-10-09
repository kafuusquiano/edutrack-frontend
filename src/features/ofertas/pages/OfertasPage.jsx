// src/features/ofertas/pages/OfertasPage.jsx
// Estudiante: ofertas abiertas para su carrera y postular. Empresa: publicar y ver postulantes. Coordinación: moderar.
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, CalendarDays, FileText, MapPin, Plus, Search, Users } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Modal from '../../../shared/components/Modal/Modal'
import Loader from '../../../shared/components/Loader/Loader'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { cerrarOferta, crearOferta, editarOferta, getOfertas, getPostulantes, postularOferta } from '../api/ofertaApi'
import { getArchivoCv } from '../../curriculum'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { ROLES } from '../../../config/constants'
import { formatDate } from '../../../shared/utils/formatDate'
import { EstadoChip } from '../../seguimiento'
import FormularioOferta from '../components/FormularioOferta'
import '../../../shared/styles/paneles.css'
import '../../../shared/styles/estados.css'
import './ofertas.css'

const MODALIDAD = { PRESENCIAL: 'Presencial', HIBRIDA: 'Híbrida', REMOTA: 'Remota' }

const Postulantes = ({ oferta }) => {
  const { error } = useNotification()
  const { data, loading } = useFetch(() => getPostulantes(oferta.id), [oferta.id])
  if (loading) return <Loader />
  if (!data?.length) return <p className="sg-meta">Todavía no hay postulantes.</p>
  return (
    <ul className="of-postulantes">
      {data.map(s => (
        <li key={s.id}>
          <div>
            <p className="of-postulante__nombre">{s.estudiante?.nombre}</p>
            <p className="sg-meta">{s.estudiante?.carrera} · {s.descripcion}</p>
          </div>
          <div className="of-postulante__acciones">
            <EstadoChip estado={s.estado} />
            {s.estudiante?.tieneCv && (
              <button type="button" className="com-btn com-btn--sec com-btn--sm"
                onClick={() => abrirArchivo(() => getArchivoCv(s.estudiante.id)).catch(() => error('No se pudo abrir el CV'))}>
                <FileText size={14} aria-hidden="true" /> CV
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

const TarjetaOferta = ({ oferta, rol, onAbrir }) => (
  <button type="button" className="av-card of-tarjeta" onClick={onAbrir}>
    <div className="of-tarjeta__cabecera">
      <div>
        <h3 className="of-tarjeta__titulo">{oferta.titulo}</h3>
        <p className="sg-meta">{oferta.empresaNombre}{oferta.area ? ` · ${oferta.area}` : ''}</p>
      </div>
      {oferta.yaPostule ? <span className="sg-chip sg-chip--ok">Postulaste</span>
        : oferta.admitePostulaciones ? <span className="sg-chip sg-chip--info">Abierta</span>
        : <span className="sg-chip sg-chip--neutro">Cerrada</span>}
    </div>
    <p className="of-tarjeta__desc">{oferta.descripcion}</p>
    <div className="of-tarjeta__datos">
      <span><MapPin size={13} aria-hidden="true" /> {MODALIDAD[oferta.modalidad]}</span>
      <span><CalendarDays size={13} aria-hidden="true" /> Hasta el {formatDate(oferta.cierrePostulacion)}</span>
      <span><Briefcase size={13} aria-hidden="true" /> {oferta.vacantes} vacante{oferta.vacantes === 1 ? '' : 's'}</span>
      {rol !== ROLES.ESTUDIANTE && <span><Users size={13} aria-hidden="true" /> {oferta.postulantes ?? 0} postulante{oferta.postulantes === 1 ? '' : 's'}</span>}
    </div>
  </button>
)

const OfertasPage = () => {
  const { user } = useAuthContext()
  const { success, error } = useNotification()
  const [params, setParams] = useSearchParams()
  const { data, loading, refetch } = useFetch(getOfertas)
  const [busqueda, setBusqueda] = useState('')
  const [modalidad, setModalidad] = useState('')
  const [formulario, setFormulario] = useState(null)   // null | {} (nueva) | oferta (editar)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  const rol = user?.rol
  const esEstudiante = rol === ROLES.ESTUDIANTE
  const esEmpresa = rol === ROLES.EMPRESA
  const esCoordinacion = rol === ROLES.COORDINADOR || rol === ROLES.ADMIN_INSTITUCION

  const ofertas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (data || []).filter(o => (!modalidad || o.modalidad === modalidad)
      && (!q || `${o.titulo} ${o.empresaNombre} ${o.area || ''} ${o.descripcion}`.toLowerCase().includes(q)))
  }, [data, busqueda, modalidad])

  const abiertaId = Number(params.get('oferta')) || null
  const abierta = (data || []).find(o => o.id === abiertaId)
  useEffect(() => { setMensaje('') }, [abiertaId])

  const accion = async (fn, texto) => {
    setEnviando(true)
    try {
      await fn()
      success(texto)
      refetch()
      return true
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo completar la acción')
      return false
    } finally {
      setEnviando(false)
    }
  }

  return (
    <MainLayout title="Ofertas">
      <div className="av-pagina">
        <div className="av-cabecera">
          <div>
            <h2 className="av-cabecera__titulo">{esEmpresa ? 'Mis ofertas de prácticas' : 'Ofertas de prácticas'}</h2>
            <p className="av-cabecera__sub">
              {esEstudiante ? 'Vacantes de empresas con convenio vigente con tu institución, para tu carrera'
                : esEmpresa ? 'Publica vacantes: les llegan a los estudiantes de las carreras que elijas'
                : 'Ofertas publicadas por las empresas en convenio'}
            </p>
          </div>
          {esEmpresa && (
            <button type="button" className="com-btn com-btn--pri" onClick={() => setFormulario({})}>
              <Plus size={16} aria-hidden="true" /> Nueva oferta
            </button>
          )}
        </div>

        <div className="of-filtros">
          <div className="msj-buscar of-buscar">
            <Search size={14} aria-hidden="true" />
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar puesto, empresa o área" aria-label="Buscar oferta" />
          </div>
          <select className="av-input of-select" value={modalidad} onChange={e => setModalidad(e.target.value)} aria-label="Modalidad">
            <option value="">Todas las modalidades</option>
            {Object.entries(MODALIDAD).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>

        {loading ? <Loader /> : ofertas.length === 0 ? (
          <div className="av-vacio">
            <span className="av-vacio__icono"><Briefcase size={34} strokeWidth={1.5} aria-hidden="true" /></span>
            <p className="av-vacio__titulo">{esEmpresa ? 'Aún no publicaste ofertas' : 'No hay ofertas por ahora'}</p>
            <p className="av-vacio__sub">{esEstudiante ? 'Te avisaremos cuando una empresa publique una vacante para tu carrera.' : ''}</p>
          </div>
        ) : (
          <div className="of-grilla">
            {ofertas.map(o => <TarjetaOferta key={o.id} oferta={o} rol={rol} onAbrir={() => setParams({ oferta: o.id })} />)}
          </div>
        )}

        <Modal isOpen={Boolean(abierta)} onClose={() => setParams({})} title={abierta?.titulo || ''} size="lg">
          {abierta && (
            <div className="of-detalle">
              <p className="sg-meta">
                {abierta.empresaNombre}{abierta.empresaSector ? ` · ${abierta.empresaSector}` : ''} · {MODALIDAD[abierta.modalidad]}
                {' · '}{abierta.vacantes} vacante{abierta.vacantes === 1 ? '' : 's'}
              </p>
              <section><h4 className="sg-subtitulo">Descripción</h4><p className="av-texto">{abierta.descripcion}</p></section>
              {abierta.requisitos && <section><h4 className="sg-subtitulo">Requisitos</h4><p className="av-texto">{abierta.requisitos}</p></section>}
              <dl className="sg-constancia__datos">
                <div><dt>Práctica</dt><dd>{formatDate(abierta.fechaInicio)} — {formatDate(abierta.fechaFin)}</dd></div>
                <div><dt>Postulaciones hasta</dt><dd>{formatDate(abierta.cierrePostulacion)}</dd></div>
                <div><dt>Carreras</dt><dd>{abierta.carreras?.length ? abierta.carreras.join(', ') : 'Todas'}</dd></div>
              </dl>

              {esEstudiante && (abierta.yaPostule ? (
                <div className="sg-aviso sg-aviso--ok">Ya postulaste. La coordinación revisará tu solicitud y la empresa verá tu CV.</div>
              ) : abierta.admitePostulaciones && (
                <div className="sg-revision">
                  <label className="av-campo">
                    <span className="av-campo__label">Mensaje para la empresa (opcional)</span>
                    <input className="av-input" maxLength={255} value={mensaje} onChange={e => setMensaje(e.target.value)}
                      placeholder="Por qué te interesa" />
                  </label>
                  <p className="msj-doc__ayuda">La empresa podrá ver tu CV si lo subiste a tu perfil. Puedes tener hasta 3 postulaciones pendientes.</p>
                  <div className="av-acciones">
                    <button type="button" className="com-btn com-btn--pri" disabled={enviando}
                      onClick={() => accion(() => postularOferta(abierta.id, mensaje), 'Postulación enviada')}>
                      Postular
                    </button>
                  </div>
                </div>
              ))}

              {(esEmpresa || esCoordinacion) && (
                <>
                  <section>
                    <h4 className="sg-subtitulo">Postulantes</h4>
                    <Postulantes oferta={abierta} />
                  </section>
                  {abierta.estado === 'ABIERTA' && (
                    <div className="av-acciones">
                      {esEmpresa && (
                        <button type="button" className="com-btn com-btn--sec" onClick={() => { setFormulario(abierta); setParams({}) }}>Editar</button>
                      )}
                      <button type="button" className="com-btn com-btn--peligro" disabled={enviando}
                        onClick={() => accion(() => cerrarOferta(abierta.id), 'Oferta cerrada').then(ok => ok && setParams({}))}>
                        {esCoordinacion ? 'Retirar oferta' : 'Cerrar oferta'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </Modal>

        <Modal isOpen={Boolean(formulario)} onClose={() => setFormulario(null)} title={formulario?.id ? 'Editar oferta' : 'Nueva oferta'} size="lg">
          {formulario && (
            <FormularioOferta inicial={formulario} onCancelar={() => setFormulario(null)}
              onGuardar={async (datos) => {
                const ok = await accion(() => (formulario.id ? editarOferta(formulario.id, datos) : crearOferta(datos)),
                  formulario.id ? 'Oferta actualizada' : 'Oferta publicada: se avisó a los estudiantes')
                if (ok) setFormulario(null)
              }} />
          )}
        </Modal>
      </div>
    </MainLayout>
  )
}

export default OfertasPage
