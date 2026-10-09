// src/features/seguimiento/pages/SeguimientoPage.jsx
// Seguimiento de una práctica: plan, bitácora, horas y constancia (?solicitud=ID en la URL)
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { getMisSolicitudes } from '../../solicitudes'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import { formatDate } from '../../../shared/utils/formatDate'
import Loader from '../../../shared/components/Loader/Loader'
import EstadoChip from '../components/EstadoChip'
import PestanaPlan from '../components/PestanaPlan'
import PestanaBitacora from '../components/PestanaBitacora'
import PestanaHoras from '../components/PestanaHoras'
import PestanaConstancia from '../components/PestanaConstancia'
import '../../../shared/styles/paneles.css'
import '../../../shared/styles/estados.css'

// Las prácticas que tienen seguimiento (no las pendientes ni las rechazadas)
const CON_SEGUIMIENTO = ['APROBADA', 'EN_CURSO', 'FINALIZADA', 'CANCELADA']
const PESTANAS = [
  { clave: 'plan',       etiqueta: 'Plan de prácticas' },
  { clave: 'bitacora',   etiqueta: 'Bitácora' },
  { clave: 'horas',      etiqueta: 'Horas' },
  { clave: 'constancia', etiqueta: 'Constancia' },
]

const SeguimientoPage = () => {
  const { user } = useAuthContext()
  const [params, setParams] = useSearchParams()
  const { data, loading } = useFetch(getMisSolicitudes)
  const [busqueda, setBusqueda] = useState('')
  const [pestana, setPestana] = useState(params.get('pestana') || 'plan')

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

  const elegir = (id) => setParams({ solicitud: id })
  const activa = practica && ['APROBADA', 'EN_CURSO'].includes(practica.estado)
  const revisor = !esEstudiante

  return (
    <MainLayout title="Seguimiento">
      <div className="av-pagina">
        <div className="av-cabecera">
          <div>
            <h2 className="av-cabecera__titulo">Seguimiento de prácticas</h2>
            <p className="av-cabecera__sub">Plan de trabajo, bitácora semanal, horas validadas y constancia</p>
          </div>
        </div>

        {loading ? <Loader /> : practicas.length === 0 ? (
          <div className="av-vacio">
            <p className="av-vacio__titulo">No hay prácticas en seguimiento</p>
            <p className="av-vacio__sub">Las prácticas aparecen aquí cuando la coordinación las aprueba.</p>
          </div>
        ) : (
          <div className={`sg-layout${esEstudiante && practicas.length === 1 ? ' sg-layout--una' : ''}`}>
            {!(esEstudiante && practicas.length === 1) && (
              <aside className="sg-lista" aria-label="Prácticas">
                {practicas.length > 5 && (
                  <div className="msj-buscar">
                    <Search size={14} aria-hidden="true" />
                    <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar" aria-label="Buscar práctica" />
                  </div>
                )}
                <ul>
                  {filtradas.map(s => (
                    <li key={s.id}>
                      <button type="button" className={`sg-lista__item${s.id === practica?.id ? ' sg-lista__item--activa' : ''}`}
                        onClick={() => elegir(s.id)} aria-current={s.id === practica?.id ? 'true' : undefined}>
                        <span className="sg-lista__titulo">{esEstudiante ? s.empresa?.nombre : s.estudiante?.nombre}</span>
                        <span className="sg-meta">{esEstudiante ? `${formatDate(s.fechaInicio)} — ${formatDate(s.fechaFin)}` : s.empresa?.nombre}</span>
                        <EstadoChip estado={s.estado} />
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
            )}

            {practica && (
              <section className="sg-detalle" aria-label="Detalle de la práctica">
                <header className="sg-detalle__cabecera">
                  <div>
                    <h3>{esEstudiante ? practica.empresa?.nombre : practica.estudiante?.nombre}</h3>
                    <p className="sg-meta">
                      {esEstudiante ? '' : `${practica.empresa?.nombre} · `}
                      {formatDate(practica.fechaInicio)} — {formatDate(practica.fechaFin)}
                      {practica.supervisor && ` · Supervisor: ${practica.supervisor.nombre}`}
                    </p>
                  </div>
                  <EstadoChip estado={practica.estado} />
                </header>

                <div className="av-filtros" role="tablist">
                  {PESTANAS.map(p => (
                    <button key={p.clave} type="button" role="tab" aria-selected={pestana === p.clave}
                      className={`av-filtro${pestana === p.clave ? ' av-filtro--activo' : ''}`} onClick={() => setPestana(p.clave)}>
                      {p.etiqueta}
                    </button>
                  ))}
                </div>

                <div className="sg-detalle__contenido" role="tabpanel">
                  {pestana === 'plan' && <PestanaPlan practica={practica} puedeRedactar={activa && !esCoordinacion} />}
                  {pestana === 'bitacora' && <PestanaBitacora practica={practica} esEstudiante={esEstudiante} puedeRevisar={revisor && activa} />}
                  {pestana === 'horas' && <PestanaHoras practica={practica} puedeRevisar={revisor && activa} />}
                  {pestana === 'constancia' && <PestanaConstancia practica={practica} esCoordinacion={esCoordinacion} />}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

export default SeguimientoPage
