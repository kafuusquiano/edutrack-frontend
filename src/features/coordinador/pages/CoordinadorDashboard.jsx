// Página principal del coordinador
import MainLayout from '../../../components/layout/MainLayout'
import ListaSolicitudes from '../components/ListaSolicitudes'
import ConveniosPorVencer from '../components/ConveniosPorVencer'
import EstudiantesRiesgo from '../components/EstudiantesRiesgo'
import DashboardChart from '../../../components/charts/DashboardChart/DashboardChart'
import { getSolicitudes } from '../../../api/solicitudApi'
import { getKPIs } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'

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
      <div className="space-y-6">

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Solicitudes totales',  value: kpis?.total        || 0, icon: '📋', color: 'bg-blue-50   border-blue-200'   },
            { label: 'Pendientes de revisar',value: kpis?.pendientes   || 0, icon: '⏳', color: 'bg-yellow-50 border-yellow-200' },
            { label: 'Prácticas en curso',   value: kpis?.enCurso      || 0, icon: '✅', color: 'bg-green-50  border-green-200'  },
            { label: 'Convenios por vencer', value: kpis?.porVencer    || 0, icon: '⚠️', color: 'bg-red-50    border-red-200'    },
          ].map(k => (
            <div key={k.label} className={`rounded-xl border p-4 ${k.color}`}>
              <p className="text-2xl mb-1">{k.icon}</p>
              <p className="text-3xl font-bold text-slate-800">{k.value}</p>
              <p className="text-xs text-slate-500 mt-1">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Gráfico */}
        <DashboardChart data={chartData} title="Estado de Solicitudes" />

        {/* Alertas */}
        <div className="grid grid-cols-2 gap-4">
          <ConveniosPorVencer />
          <EstudiantesRiesgo  />
        </div>

        {/* Tabla solicitudes recientes */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-700 mb-4">Solicitudes recientes</h3>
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