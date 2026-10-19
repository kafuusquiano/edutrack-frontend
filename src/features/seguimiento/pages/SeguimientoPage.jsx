// src/features/seguimiento/pages/SeguimientoPage.jsx
// Seguimiento de una práctica: plan, bitácora, horas y constancia (?solicitud=ID&pestana=… en la URL)
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ListChecks, Search } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { getMisSolicitudes, parteQueActuaSolicitud } from '../../solicitudes'
import { derivarHoras, getTotalHoras } from '../../horas'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import { formatDate } from '../../../shared/utils/formatDate'
import { Avatar, EncabezadoPagina, EstadoError, EstadoVacio, FranjasPartes, Panel, Pestanas, Progreso } from '../../../shared/ui'
import EstadoChip from '../components/EstadoChip'
import PestanaPlan from '../components/PestanaPlan'
import PestanaBitacora from '../components/PestanaBitacora'
import PestanaHoras from '../components/PestanaHoras'
import PestanaConstancia from '../components/PestanaConstancia'
import '../components/seguimiento.css'
import { t } from '../../../shared/i18n'

// Las prácticas que tienen seguimiento (no las pendientes ni las rechazadas)
const CON_SEGUIMIENTO = ['APROBADA', 'EN_CURSO', 'FINALIZADA', 'CANCELADA']
const PESTANAS = [
  { valor: 'plan',       etiqueta: 'Plan de prácticas' },
  { valor: 'bitacora',   etiqueta: 'Bitácora' },
  { valor: 'horas',      etiqueta: 'Horas' },
  { valor: 'constancia', etiqueta: 'Constancia' },
]

/** Horas aprobadas de la práctica en la credencial (las requeridas vienen de la práctica, no de quien mira) */
const HorasCredencial = ({ practica, version }) => {
  const { user } = useAuthContext()
  const { data, loading, error } = useFetch(() => getTotalHoras(practica.id), [practica.id, version])
  if (loading || error || !data) return null
  const h = derivarHoras(data, user)
  return <Progreso valor={h.aprobadas} total={h.requeridas} compacto etiqueta="Horas aprobadas de la práctica" />
}

const SeguimientoPage = () => {
  const { user } = useAuthContext()
  const [params, setParams] = useSearchParams()
  const { data, loading, error, refetch } = useFetch(getMisSolicitudes)
  const [busqueda, setBusqueda] = useState('')
  // Sin pestaña elegida: «Constancia» si la práctica está finalizada; si no, «Plan»
  const [pestanaElegida, setPestana] = useState(params.get('pestana'))
  const [versionHoras, setVersionHoras] = useState(0)   // sube al revisar horas: la credencial vuelve a pedir el total

  const esEstudiante = user?.rol === ROLES.ESTUDIANTE
  const esCoordinacion = user?.rol === ROLES.COORDINADOR || user?.rol === ROLES.ADMIN_INSTITUCION

  const practicas = useMemo(() => (data || [])
    .filter(s => CON_SEGUIMIENTO.includes(s.estado))
    .sort((a, b) => (a.estado === 'EN_CURSO' ? -1 : 0) - (b.estado === 'EN_CURSO' ? -1 : 0) || b.id - a.id), [data])

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return q ? practicas.filter(s => `${s.estudiante?.nombre} ${s.empresa?.nombre}`.toLowerCase().includes(q)) : practicas
  }, [practicas, busqueda])

  const elegidaId = Number(params.get('solicitud')) || practicas[0]?.id
  const practica = practicas.find(s => s.id === elegidaId)

  useEffect(() => {
    if (params.get('pestana')) setPestana(params.get('pestana'))
  }, [params])

  const pestana = pestanaElegida || (practica?.estado === 'FINALIZADA' ? 'constancia' : 'plan')
  const elegir = (id) => { setPestana(null); setParams({ solicitud: id }) }
  const activa = practica && ['APROBADA', 'EN_CURSO'].includes(practica.estado)
  const revisor = !esEstudiante
  const unaSola = esEstudiante && practicas.length === 1

  let contenido
  if (error) contenido = <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
  else if (loading) contenido = <div className="seg-cargando seg-cargando--alto" aria-label={t('Cargando prácticas')} />
  else if (!practicas.length) {
    contenido = (
      <Panel>
        <EstadoVacio icono={ListChecks} titulo="No hay prácticas en seguimiento">
          Las prácticas aparecen aquí cuando la coordinación las aprueba.
        </EstadoVacio>
      </Panel>
    )
  } else {
    contenido = (
      <div className={`seg-layout${unaSola ? ' seg-layout--una' : ''}`}>
        {!unaSola && (
          <aside className="seg-lista" aria-label={t('Prácticas')}>
            {practicas.length > 5 && (
              <label className="seg-lista__buscar">
                <Search size={16} aria-hidden="true" />
                <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder={t('Buscar')} aria-label={t('Buscar práctica')} />
              </label>
            )}
            <ul>
              {filtradas.map(s => (
                <li key={s.id}>
                  <button type="button" className={`seg-lista__item${s.id === practica?.id ? ' es-activa' : ''}`}
                    onClick={() => elegir(s.id)} aria-current={s.id === practica?.id ? 'true' : undefined}>
                    <Avatar nombre={esEstudiante ? s.empresa?.nombre : s.estudiante?.nombre} tamano="sm" />
                    <span className="seg-lista__textos">
                      <span className="seg-lista__titulo">{esEstudiante ? s.empresa?.nombre : s.estudiante?.nombre}</span>
                      <span className="seg-meta">{esEstudiante ? `${formatDate(s.fechaInicio)} — ${formatDate(s.fechaFin)}` : s.empresa?.nombre}</span>
                    </span>
                    <span className="seg-lista__estado">
                      <EstadoChip estado={s.estado} />
                      <FranjasPartes actua={parteQueActuaSolicitud(s)} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {practica && (
          <section className="seg-detalle" aria-label={t('Detalle de la práctica')}>
            {/* Credencial de la práctica: la persona y las tres partes */}
            <header className="seg-credencial">
              <div className="seg-credencial__franja">
                <span>{user?.institucionNombre || t('Práctica preprofesional')}</span>
                <span className="seg-credencial__estado">
                  <EstadoChip estado={practica.estado} />
                  <FranjasPartes actua={parteQueActuaSolicitud(practica)} />
                </span>
              </div>
              <div className="seg-credencial__cuerpo">
                <Avatar nombre={esEstudiante ? user?.nombre : practica.estudiante?.nombre} foto={esEstudiante ? user?.fotoPerfil : undefined} tamano="lg" className="ui-avatar--estudiante" />
                <div className="seg-credencial__textos">
                  <h2 className="seg-credencial__nombre">{esEstudiante ? user?.nombre : practica.estudiante?.nombre}</h2>
                  <p className="seg-meta">{formatDate(practica.fechaInicio)} — {formatDate(practica.fechaFin)}</p>
                  <HorasCredencial practica={practica} version={versionHoras} />
                </div>
              </div>
              <dl className="seg-partes">
                <div className="seg-parte seg-parte--empresa"><dt>{t('Empresa')}</dt><dd>{practica.empresa?.nombre || '—'}</dd></div>
                {practica.supervisor && <div className="seg-parte seg-parte--empresa"><dt>{t('Supervisor')}</dt><dd>{practica.supervisor.nombre}</dd></div>}
              </dl>
            </header>

            <Pestanas etiqueta="Secciones del seguimiento" valor={pestana} onCambiar={setPestana} opciones={PESTANAS} />

            <div className="seg-detalle__contenido" role="tabpanel">
              {pestana === 'plan' && <PestanaPlan practica={practica} puedeRedactar={activa && !esCoordinacion} />}
              {pestana === 'bitacora' && <PestanaBitacora practica={practica} esEstudiante={esEstudiante} puedeRevisar={revisor && activa} />}
              {pestana === 'horas' && <PestanaHoras practica={practica} puedeRevisar={revisor && activa} onHorasRevisadas={() => setVersionHoras(v => v + 1)} />}
              {pestana === 'constancia' && <PestanaConstancia practica={practica} esCoordinacion={esCoordinacion} />}
            </div>
          </section>
        )}
      </div>
    )
  }

  return (
    <MainLayout title="Seguimiento">
      <div className="sg">
        <EncabezadoPagina titulo="Seguimiento" descripcion="Plan de trabajo, bitácora semanal, horas validadas y constancia de cada práctica." />
        {contenido}
      </div>
    </MainLayout>
  )
}

export default SeguimientoPage
