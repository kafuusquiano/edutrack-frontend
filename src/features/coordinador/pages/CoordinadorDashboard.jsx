import MainLayout from '../../../components/layout/MainLayout'
import ListaSolicitudes from '../components/ListaSolicitudes'
import ConveniosPorVencer from '../components/ConveniosPorVencer'
import EstudiantesRiesgo from '../components/EstudiantesRiesgo'
import DashboardChart from '../../../components/charts/DashboardChart/DashboardChart'
import { getSolicitudes } from '../../../api/solicitudApi'
import { getKPIs } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'
import '../../../assets/styles/dashboard.css'

const KPI_CONFIG = [
  { key: 'total',      label: 'Solicitudes totales',   icon: '📋', mod: 'blue'   },
  { key: 'pendientes', label: 'Pendientes de revisar',  icon: '⏳', mod: 'yellow' },
  { key: 'enCurso',    label: 'Prácticas en curso',     icon: '✅', mod: 'green'  },
  { key: 'porVencer',  label: 'Convenios por vencer',   icon: '⚠️', mod: 'red'    },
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

        {/* KPIs */}
        <div className="kpi-grid kpi-grid--4">
          {KPI_CONFIG.map(k => (
            <div key={k.key} className={`kpi-card kpi-card--${k.mod}`}>
              <p className="kpi-card__icon">{k.icon}</p>
              <p className="kpi-card__value">{kpis?.[k.key] || 0}</p>
              <p className="kpi-card__label">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Gráfico */}
        <DashboardChart data={chartData} title="Estado de Solicitudes" />

        {/* Alertas */}
        <div className="alert-grid">
          <ConveniosPorVencer />
          <EstudiantesRiesgo />
        </div>

        {/* Tabla solicitudes recientes */}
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