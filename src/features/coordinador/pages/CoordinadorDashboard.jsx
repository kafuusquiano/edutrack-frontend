import { useMemo, useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import ConveniosPorVencer from '../components/ConveniosPorVencer'
import { getSolicitudes } from '../../../api/solicitudApi'
import { getKPIs } from '../../../api/reporteApi'
import { getEmpresas } from '../../../api/empresaApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate } from '../../../utils/formatDate'
import '../../../assets/styles/dashboard.css'
import './CoordinadorDashboard.css'

/* ─────────────────────────────────────────────────────────────
   ÍCONOS
   ───────────────────────────────────────────────────────────── */
const IconSolicitudes = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)
const IconPendientes = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 7v5l3 3"/>
  </svg>
)
const IconPracticas = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    <line x1="12" y1="12" x2="12" y2="16"/>
    <line x1="10" y1="14" x2="14" y2="14"/>
  </svg>
)
const IconEmpresas = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)
const IconSearch = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)
const IconChevron = ({ open }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform .2s' }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

/* ─────────────────────────────────────────────────────────────
   BADGE DE ESTADO
   ───────────────────────────────────────────────────────────── */
const BADGE_MOD = {
  PENDIENTE:  { mod: 'yellow', label: 'Pendiente'  },
  APROBADA:   { mod: 'blue',   label: 'Aprobada'   },
  EN_CURSO:   { mod: 'green',  label: 'En curso'   },
  RECHAZADA:  { mod: 'red',    label: 'Rechazada'  },
  FINALIZADA: { mod: 'gray',   label: 'Finalizada' },
  CANCELADA:  { mod: 'red',    label: 'Cancelada'  },
}

/* ─────────────────────────────────────────────────────────────
   KPI CARD
   ───────────────────────────────────────────────────────────── */
const KpiCard = ({ icon, label, value, sub, mod, loading }) => (
  <div className={`cdb-kpi cdb-kpi--${mod}`}>
    <div className="cdb-kpi__top">
      <span className="cdb-kpi__icon">{icon}</span>
      <span className="cdb-kpi__label">{label}</span>
    </div>
    <p className="cdb-kpi__value">
      {loading ? <span className="cdb-kpi__skeleton" /> : value}
    </p>
    <p className="cdb-kpi__sub">{sub}</p>
  </div>
)

/* ─────────────────────────────────────────────────────────────
   HEADER DEL DASHBOARD
   ───────────────────────────────────────────────────────────── */
const DashHeader = () => {
  const now   = new Date()
  const fecha = now.toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const fechaStr = fecha.charAt(0).toUpperCase() + fecha.slice(1)

  return (
    <div className="cdb-header">
      <div>
        <h2 className="cdb-header__title">Panel Coordinador</h2>
        <p className="cdb-header__fecha">{fechaStr}</p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB BAR
   ───────────────────────────────────────────────────────────── */
const TABS = [
  { id: 'resumen',      label: 'Resumen'      },
  { id: 'solicitudes',  label: 'Solicitudes'  },
  { id: 'empresas',     label: 'Empresas'     },
  { id: 'estudiantes',  label: 'Estudiantes'  },
]

const TabBar = ({ active, onChange }) => (
  <div className="cdb-tabs">
    {TABS.map(t => (
      <button
        key={t.id}
        className={`cdb-tab${active === t.id ? ' cdb-tab--active' : ''}`}
        onClick={() => onChange(t.id)}
      >
        {t.label}
      </button>
    ))}
  </div>
)

/* ─────────────────────────────────────────────────────────────
   TAB: SOLICITUDES — con filtro por estado + búsqueda
   ───────────────────────────────────────────────────────────── */
const FILTROS = [
  { key: 'ALL',        label: 'Todas'     },
  { key: 'PENDIENTE',  label: 'Pendientes'},
  { key: 'APROBADA',   label: 'Aprobadas' },
  { key: 'EN_CURSO',   label: 'En curso'  },
  { key: 'FINALIZADA', label: 'Finalizadas'},
  { key: 'RECHAZADA',  label: 'Rechazadas'},
  { key: 'CANCELADA',  label: 'Canceladas'},
]

const TabSolicitudes = ({ solicitudes, loading }) => {
  const [filtro, setFiltro]     = useState('ALL')
  const [busqueda, setBusqueda] = useState('')

  const filtradas = useMemo(() => {
    if (!solicitudes) return []
    return solicitudes.filter(s => {
      const matchEstado  = filtro === 'ALL' || s.estado === filtro
      const term         = busqueda.toLowerCase()
      const matchBusq    = !term ||
        s.estudiante?.nombre?.toLowerCase().includes(term) ||
        s.empresa?.nombre?.toLowerCase().includes(term)
      return matchEstado && matchBusq
    })
  }, [solicitudes, filtro, busqueda])

  if (loading) return (
    <div className="cv-loading">
      <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
    </div>
  )

  return (
    <div className="panel">
      <div className="panel__header">
        <h3 className="panel__title">Solicitudes</h3>
        <span className="cdb-table__count">{filtradas.length} registros</span>
      </div>

      {/* Barra de búsqueda */}
      <div className="cdb-search-wrap">
        <span className="cdb-search-icon"><IconSearch /></span>
        <input
          className="cdb-search"
          placeholder="Buscar por estudiante o empresa…"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />
      </div>

      {/* Pills de filtro */}
      <div className="cdb-pills">
        {FILTROS.map(f => {
          const count = f.key === 'ALL'
            ? solicitudes?.length ?? 0
            : solicitudes?.filter(s => s.estado === f.key).length ?? 0
          return (
            <button
              key={f.key}
              className={`cdb-pill${filtro === f.key ? ' cdb-pill--active' : ''}`}
              onClick={() => setFiltro(f.key)}
            >
              {f.label}
              <span className="cdb-pill__count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Tabla */}
      {filtradas.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem 1rem' }}>
          <p className="empty-state__text">Sin resultados para este filtro</p>
        </div>
      ) : (
        <div className="cdb-table-wrap">
          <table className="cdb-table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Empresa</th>
                <th>Inicio</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map(s => {
                const cfg     = BADGE_MOD[s.estado] || { mod: 'gray', label: s.estado }
                const inicial = (s.estudiante?.nombre?.[0] || '?').toUpperCase()
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="cdb-table__user">
                        <span className="cdb-table__avatar">{inicial}</span>
                        <span className="cdb-table__name">{s.estudiante?.nombre || '—'}</span>
                      </div>
                    </td>
                    <td className="cdb-table__secondary">{s.empresa?.nombre || '—'}</td>
                    <td className="cdb-table__date">{formatDate(s.fechaInicio)}</td>
                    <td><span className={`badge badge--${cfg.mod}`}>{cfg.label}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB: EMPRESAS
   ───────────────────────────────────────────────────────────── */
const EmpresaRow = ({ empresa }) => {
  const [open, setOpen] = useState(false)

  return (
    <div className="cdb-empresa">
      <button className="cdb-empresa__header" onClick={() => setOpen(o => !o)}>
        <div className="cdb-empresa__left">
          <span className="cdb-empresa__avatar">
            {(empresa.nombre?.[0] || 'E').toUpperCase()}
          </span>
          <div>
            <p className="cdb-empresa__name">{empresa.nombre || '—'}</p>
            <p className="cdb-empresa__sector">{empresa.sector || empresa.rubro || 'Sin sector'}</p>
          </div>
        </div>
        <div className="cdb-empresa__right">
          {empresa.convenioActivo !== false && (
            <span className="badge badge--green">Convenio activo</span>
          )}
          <IconChevron open={open} />
        </div>
      </button>

      {open && (
        <div className="cdb-empresa__body">
          <div className="cdb-empresa__grid">
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">RUC</span>
              <span className="cdb-empresa__field-val">{empresa.ruc || '—'}</span>
            </div>
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">Contacto</span>
              <span className="cdb-empresa__field-val">{empresa.contacto || empresa.email || '—'}</span>
            </div>
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">Teléfono</span>
              <span className="cdb-empresa__field-val">{empresa.telefono || '—'}</span>
            </div>
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">Dirección</span>
              <span className="cdb-empresa__field-val">{empresa.direccion || '—'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const TabEmpresas = ({ empresas, loading }) => {
  const [busqueda, setBusqueda] = useState('')

  const filtradas = useMemo(() => {
    if (!empresas) return []
    const term = busqueda.toLowerCase()
    return !term ? empresas : empresas.filter(e =>
      e.nombre?.toLowerCase().includes(term) ||
      e.sector?.toLowerCase().includes(term) ||
      e.rubro?.toLowerCase().includes(term)
    )
  }, [empresas, busqueda])

  if (loading) return (
    <div className="panel">
      <div className="cv-loading">
        <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
      </div>
    </div>
  )

  return (
    <div className="panel">
      <div className="panel__header">
        <h3 className="panel__title">Empresas registradas</h3>
        <span className="cdb-table__count">{filtradas.length} empresas</span>
      </div>

      <div className="cdb-search-wrap">
        <span className="cdb-search-icon"><IconSearch /></span>
        <input
          className="cdb-search"
          placeholder="Buscar empresa o sector…"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />
      </div>

      <div className="cdb-empresa-list">
        {filtradas.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <p className="empty-state__text">No se encontraron empresas</p>
          </div>
        ) : (
          filtradas.map(e => <EmpresaRow key={e.id} empresa={e} />)
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB: ESTUDIANTES EN RIESGO
   ───────────────────────────────────────────────────────────── */

// Colores de barra según porcentaje de horas completadas
const barColor = (pct) => {
  if (pct >= 75) return '#10b981'   // verde — bien encaminado
  if (pct >= 40) return '#f59e0b'   // amarillo — atención
  return '#ef4444'                   // rojo — en riesgo
}

const EstudianteRiesgoCard = ({ estudiante }) => {
  const horasCompletas = estudiante.horasCompletadas ?? 0
  const horasTotal     = estudiante.horasTotal ?? 100
  const pct            = Math.min(100, Math.round((horasCompletas / horasTotal) * 100))
  const color          = barColor(pct)
  const inicial        = (estudiante.nombre?.[0] || '?').toUpperCase()

  // Nivel de riesgo textual
  const nivel = pct >= 75 ? { label: 'Al día',   mod: 'green'  }
              : pct >= 40 ? { label: 'Atención',  mod: 'yellow' }
              :              { label: 'En riesgo', mod: 'red'    }

  return (
    <div className="cdb-est-card">
      <div className="cdb-est-card__top">
        <div className="cdb-est-card__user">
          <span className="cdb-table__avatar" style={{ background: `${color}20`, color }}>
            {inicial}
          </span>
          <div>
            <p className="cdb-est-card__name">{estudiante.nombre || '—'}</p>
            <p className="cdb-est-card__empresa">{estudiante.empresa || 'Sin empresa asignada'}</p>
          </div>
        </div>
        <span className={`badge badge--${nivel.mod}`}>{nivel.label}</span>
      </div>

      <div className="cdb-est-card__progress">
        <div className="cdb-est-card__progress-labels">
          <span className="cdb-est-card__progress-text">
            {horasCompletas} / {horasTotal} horas
          </span>
          <span className="cdb-est-card__progress-pct" style={{ color }}>{pct}%</span>
        </div>
        <div className="cdb-progress-track">
          <div
            className="cdb-progress-bar"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
      </div>

      {estudiante.observacion && (
        <p className="cdb-est-card__obs">{estudiante.observacion}</p>
      )}
    </div>
  )
}

const TabEstudiantes = ({ solicitudes, loading }) => {
  // Derivamos "estudiantes en riesgo" desde solicitudes EN_CURSO
  // que tengan bajo porcentaje de horas o flag de riesgo
  const estudiantes = useMemo(() => {
    if (!solicitudes) return []
    return solicitudes
      .filter(s => s.estado === 'EN_CURSO')
      .map(s => ({
        id:               s.id,
        nombre:           s.estudiante?.nombre,
        empresa:          s.empresa?.nombre,
        horasCompletadas: s.horasCompletadas ?? s.horas ?? 0,
        horasTotal:       s.horasTotales ?? s.horasRequeridas ?? 100,
        observacion:      s.observacion ?? null,
      }))
      .sort((a, b) => {
        const pctA = (a.horasCompletadas / a.horasTotal)
        const pctB = (b.horasCompletadas / b.horasTotal)
        return pctA - pctB  // menor % primero (mayor riesgo arriba)
      })
  }, [solicitudes])

  if (loading) return (
    <div className="panel">
      <div className="cv-loading">
        <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
      </div>
    </div>
  )

  const enRiesgo = estudiantes.filter(e => {
    const pct = (e.horasCompletadas / e.horasTotal) * 100
    return pct < 40
  })

  return (
    <div>
      {enRiesgo.length > 0 && (
        <div className="cdb-alert-banner">
          <span className="cdb-alert-banner__dot" />
          {enRiesgo.length} estudiante{enRiesgo.length > 1 ? 's' : ''} con progreso crítico (&lt;40%)
        </div>
      )}

      <div className="panel">
        <div className="panel__header">
          <h3 className="panel__title">Progreso de estudiantes</h3>
          <span className="cdb-table__count">{estudiantes.length} activos</span>
        </div>

        {estudiantes.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <p className="empty-state__text">No hay prácticas en curso</p>
          </div>
        ) : (
          <div className="cdb-est-list">
            {estudiantes.map(e => <EstudianteRiesgoCard key={e.id} estudiante={e} />)}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB: RESUMEN (original)
   ───────────────────────────────────────────────────────────── */
const TablaSolicitudesResumen = ({ solicitudes, loading }) => {
  if (loading) return (
    <div className="cv-loading">
      <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
    </div>
  )
  if (!solicitudes?.length) return (
    <div className="empty-state" style={{ padding: '2rem 1rem' }}>
      <p className="empty-state__text">No hay solicitudes registradas</p>
    </div>
  )
  return (
    <div className="cdb-table-wrap">
      <table className="cdb-table">
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Empresa</th>
            <th>Inicio</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {solicitudes.slice(0, 8).map(s => {
            const cfg     = BADGE_MOD[s.estado] || { mod: 'gray', label: s.estado }
            const inicial = (s.estudiante?.nombre?.[0] || '?').toUpperCase()
            return (
              <tr key={s.id}>
                <td>
                  <div className="cdb-table__user">
                    <span className="cdb-table__avatar">{inicial}</span>
                    <span className="cdb-table__name">{s.estudiante?.nombre || '—'}</span>
                  </div>
                </td>
                <td className="cdb-table__secondary">{s.empresa?.nombre || '—'}</td>
                <td className="cdb-table__date">{formatDate(s.fechaInicio)}</td>
                <td><span className={`badge badge--${cfg.mod}`}>{cfg.label}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const TabResumen = ({ solicitudes, loadS, kpis, loadK }) => (
  <div className="cdb-body">
    <div className="cdb-main">
      <div className="panel">
        <div className="panel__header">
          <h3 className="panel__title">Solicitudes recientes</h3>
          <span className="cdb-table__count">
            {loadS ? '—' : `${Math.min(solicitudes?.length ?? 0, 8)} de ${solicitudes?.length ?? 0}`}
          </span>
        </div>
        <TablaSolicitudesResumen solicitudes={solicitudes} loading={loadS} />
      </div>
    </div>
    <div className="cdb-side">
      <ConveniosPorVencer />
    </div>
  </div>
)

/* ─────────────────────────────────────────────────────────────
   DASHBOARD PRINCIPAL
   ───────────────────────────────────────────────────────────── */
const CoordinadorDashboard = () => {
  const [tab, setTab] = useState('resumen')

  const { data: kpis,        loading: loadK } = useFetch(getKPIs)
  const { data: solicitudes, loading: loadS } = useFetch(getSolicitudes)
  const { data: empresas,    loading: loadE } = useFetch(getEmpresas)

  const finalizadas = useMemo(
    () => solicitudes?.filter(s => s.estado === 'FINALIZADA').length || 0,
    [solicitudes]
  )

  return (
    <MainLayout title="Panel Coordinador">
      <div className="page">

        <DashHeader />

        {/* KPIs siempre visibles */}
        <div className="cdb-kpi-grid">
          <KpiCard
            icon={<IconSolicitudes />}
            label="Solicitudes totales"
            value={kpis?.total ?? 0}
            sub={`${finalizadas} finalizadas`}
            mod="blue"
            loading={loadK}
          />
          <KpiCard
            icon={<IconPendientes />}
            label="Pendientes de revisar"
            value={kpis?.pendientes ?? 0}
            sub="Requieren acción"
            mod="yellow"
            loading={loadK}
          />
          <KpiCard
            icon={<IconPracticas />}
            label="Prácticas en curso"
            value={kpis?.enCurso ?? 0}
            sub="Estudiantes activos"
            mod="green"
            loading={loadK}
          />
          <KpiCard
            icon={<IconEmpresas />}
            label="Empresas registradas"
            value={loadE ? '—' : (empresas?.length ?? 0)}
            sub={`${kpis?.porVencer ?? 0} convenios por vencer`}
            mod="purple"
            loading={loadE}
          />
        </div>

        {/* Tabs */}
        <TabBar active={tab} onChange={setTab} />

        {/* Contenido por tab */}
        {tab === 'resumen'     && (
          <TabResumen
            solicitudes={solicitudes} loadS={loadS}
            kpis={kpis}              loadK={loadK}
          />
        )}
        {tab === 'solicitudes' && (
          <TabSolicitudes solicitudes={solicitudes} loading={loadS} />
        )}
        {tab === 'empresas'    && (
          <TabEmpresas empresas={empresas} loading={loadE} />
        )}
        {tab === 'estudiantes' && (
          <TabEstudiantes solicitudes={solicitudes} loading={loadS} />
        )}

      </div>
    </MainLayout>
  )
}

export default CoordinadorDashboard