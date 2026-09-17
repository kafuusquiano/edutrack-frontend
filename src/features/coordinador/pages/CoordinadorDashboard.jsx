import MainLayout from '../../../components/layout/MainLayout'
import ListaSolicitudes from '../components/ListaSolicitudes'
import ConveniosPorVencer from '../components/ConveniosPorVencer'
import EstudiantesRiesgo from '../components/EstudiantesRiesgo'
import DashboardChart from '../../../components/charts/DashboardChart/DashboardChart'
import { getSolicitudes } from '../../../api/solicitudApi'
import { getKPIs } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'
import '../../../assets/styles/dashboard.css'

/* ── Íconos Tabler (reemplazan emojis) ── */
const IconSolicitudes = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)

const IconPendientes = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 7v5l3 3"/>
  </svg>
)

const IconPracticas = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    <line x1="12" y1="12" x2="12" y2="16"/>
    <line x1="10" y1="14" x2="14" y2="14"/>
  </svg>
)

const IconConvenios = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3v4a1 1 0 0 0 1 1h4"/>
    <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/>
    <circle cx="12" cy="14" r="2"/>
    <path d="M12 12v-1"/>
    <path d="M12 16v1"/>
  </svg>
)

const KPI_CONFIG = [
  {
    key:   'total',
    label: 'Solicitudes totales',
    mod:   'blue',
    Icon:  IconSolicitudes,
  },
  {
    key:   'pendientes',
    label: 'Pendientes de revisar',
    mod:   'yellow',
    Icon:  IconPendientes,
  },
  {
    key:   'enCurso',
    label: 'Prácticas en curso',
    mod:   'green',
    Icon:  IconPracticas,
  },
  {
    key:   'porVencer',
    label: 'Convenios por vencer',
    mod:   'red',
    Icon:  IconConvenios,
  },
]

const CoordinadorDashboard = () => {
  const { data: solicitudes, loading, refetch } = useFetch(getSolicitudes)
  const { data: kpis }                          = useFetch(getKPIs)

  const chartData = [
    { name: 'Pendientes',  valor: kpis?.pendientes  || 0 },
    { name: 'Aprobadas',   valor: kpis?.aprobadas   || 0 },
    { name: 'En curso',    valor: kpis?.enCurso     || 0 },
    { name: 'Finalizadas', valor: kpis?.finalizadas || 0 },
  ]

  return (
    <MainLayout title="Panel Coordinador">
      <div className="page">

        {/* ── KPIs ── */}
        <div className="kpi-grid kpi-grid--4">
          {KPI_CONFIG.map(({ key, label, mod, Icon }) => (
            <div key={key} className={`kpi-card kpi-card--${mod}`}>
              <div className="kpi-card__icon">
                <Icon />
              </div>
              <p className="kpi-card__value">{kpis?.[key] ?? 0}</p>
              <p className="kpi-card__label">{label}</p>
            </div>
          ))}
        </div>

        {/* ── Gráfico ── */}
        <DashboardChart data={chartData} title="Estado de Solicitudes" />

        {/* ── Alertas ── */}
        <div className="alert-grid">
          <ConveniosPorVencer />
          <EstudiantesRiesgo />
        </div>

        {/* ── Solicitudes recientes ── */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Solicitudes recientes</h3>
          </div>
          <ListaSolicitudes
            solicitudes={solicitudes?.slice(0, 5)}
            loading={loading}
            onRefetch={refetch}
          />
        </div>

      </div>
    </MainLayout>
  )
}

export default CoordinadorDashboard