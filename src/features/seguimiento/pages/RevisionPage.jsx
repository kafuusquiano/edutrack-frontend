// src/features/seguimiento/pages/RevisionPage.jsx
// Bandeja de quien valida: horas, informes semanales y (coordinación) planes que esperan respuesta
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { getHorasPendientes } from '../../horas'
import { getInformesPorRevisar, getPlanesPorRevisar, revisarInforme } from '../api/seguimientoApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { ROLES } from '../../../config/constants'
import { RUTAS_POR_ROL } from '../../../config/rutasPorRol'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import Loader from '../../../shared/components/Loader/Loader'
import ListaHorasRevision from '../components/ListaHorasRevision'
import '../../../shared/styles/paneles.css'
import '../../../shared/styles/estados.css'

const Vacio = ({ texto }) => (
  <div className="av-vacio"><p className="av-vacio__titulo">Todo al día</p><p className="av-vacio__sub">{texto}</p></div>
)

const HorasPendientes = () => {
  const { data, loading, refetch } = useFetch(getHorasPendientes)
  // Agrupadas por práctica: se aprueban de a un estudiante
  const grupos = useMemo(() => {
    const mapa = new Map()
    ;(data || []).forEach(r => {
      if (!mapa.has(r.solicitudId)) mapa.set(r.solicitudId, { estudiante: r.estudianteNombre, registros: [] })
      mapa.get(r.solicitudId).registros.push(r)
    })
    return [...mapa.entries()]
  }, [data])
  if (loading) return <Loader />
  if (!grupos.length) return <Vacio texto="No hay horas esperando tu aprobación." />
  return grupos.map(([solicitudId, g]) => (
    <article key={solicitudId} className="av-card sg-grupo">
      <div className="sg-grupo__cabecera">
        <h3>{g.estudiante}</h3>
        <span className="sg-meta">{g.registros.reduce((s, r) => s + r.horas, 0)} h pendientes</span>
      </div>
      <ListaHorasRevision registros={g.registros} puedeRevisar onCambio={refetch} />
    </article>
  ))
}

const InformesPendientes = ({ rutaSeguimiento }) => {
  const { success, error } = useNotification()
  const { data, loading, refetch } = useFetch(getInformesPorRevisar)
  const [comentarios, setComentarios] = useState({})
  if (loading) return <Loader />
  if (!data?.length) return <Vacio texto="No hay informes semanales sin revisar." />
  const revisar = async (i) => {
    try {
      await revisarInforme(i.id, comentarios[i.id] || null)
      success('Informe revisado')
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo revisar')
    }
  }
  return data.map(i => (
    <article key={i.id} className="sg-informe">
      <div className="sg-informe__cabecera">
        <h4>{i.estudianteNombre} · semana del {formatDate(i.semanaInicio)}</h4>
        <Link className="sg-enlace" to={`${rutaSeguimiento}?solicitud=${i.solicitudId}&pestana=bitacora`}>Ver práctica</Link>
      </div>
      <dl className="sg-informe__datos">
        <dt>Actividades</dt><dd>{i.actividades}</dd>
        {i.aprendizajes && <><dt>Aprendizajes</dt><dd>{i.aprendizajes}</dd></>}
        {i.dificultades && <><dt>Dificultades</dt><dd>{i.dificultades}</dd></>}
      </dl>
      <div className="sg-revision sg-revision--compacta">
        <input className="av-input" maxLength={1000} value={comentarios[i.id] || ''} aria-label="Comentario"
          onChange={e => setComentarios(c => ({ ...c, [i.id]: e.target.value }))} placeholder="Comentario para el estudiante (opcional)" />
        <button type="button" className="com-btn com-btn--ok com-btn--sm" onClick={() => revisar(i)}>Marcar revisado</button>
      </div>
    </article>
  ))
}

const PlanesPendientes = ({ rutaSeguimiento }) => {
  const { data, loading } = useFetch(getPlanesPorRevisar)
  if (loading) return <Loader />
  if (!data?.length) return <Vacio texto="No hay planes de prácticas esperando aprobación." />
  return (
    <ul className="sg-planes">
      {data.map(p => (
        <li key={p.id} className="av-card sg-grupo">
          <div className="sg-grupo__cabecera">
            <div>
              <h3>{p.estudianteNombre} · {p.empresaNombre}</h3>
              <span className="sg-meta">Enviado por {p.actualizadoPor} · {formatDateTime(p.actualizadoEn)}</span>
            </div>
            <Link className="com-btn com-btn--pri com-btn--sm" to={`${rutaSeguimiento}?solicitud=${p.solicitudId}&pestana=plan`}>
              Revisar
            </Link>
          </div>
        </li>
      ))}
    </ul>
  )
}

const RevisionPage = () => {
  const { user } = useAuthContext()
  const esCoordinacion = user?.rol === ROLES.COORDINADOR || user?.rol === ROLES.ADMIN_INSTITUCION
  const rutaSeguimiento = RUTAS_POR_ROL[user?.rol]?.seguimiento
  const pestanas = [
    { clave: 'horas', etiqueta: 'Horas' },
    { clave: 'informes', etiqueta: 'Informes semanales' },
    ...(esCoordinacion ? [{ clave: 'planes', etiqueta: 'Planes de prácticas' }] : []),
  ]
  const [pestana, setPestana] = useState('horas')

  return (
    <MainLayout title="Revisión">
      <div className="av-pagina">
        <div className="av-cabecera">
          <div>
            <h2 className="av-cabecera__titulo">Por revisar</h2>
            <p className="av-cabecera__sub">
              {esCoordinacion
                ? 'Planes de prácticas por aprobar y, como respaldo, horas e informes que la empresa no revisó'
                : 'Valida las horas y los informes de tus practicantes: solo las horas aprobadas cuentan para finalizar'}
            </p>
          </div>
        </div>
        <div className="av-filtros" role="tablist">
          {pestanas.map(p => (
            <button key={p.clave} type="button" role="tab" aria-selected={pestana === p.clave}
              className={`av-filtro${pestana === p.clave ? ' av-filtro--activo' : ''}`} onClick={() => setPestana(p.clave)}>
              {p.etiqueta}
            </button>
          ))}
        </div>
        <div className="av-lista">
          {pestana === 'horas' && <HorasPendientes />}
          {pestana === 'informes' && <InformesPendientes rutaSeguimiento={rutaSeguimiento} />}
          {pestana === 'planes' && <PlanesPendientes rutaSeguimiento={rutaSeguimiento} />}
        </div>
      </div>
    </MainLayout>
  )
}

export default RevisionPage
