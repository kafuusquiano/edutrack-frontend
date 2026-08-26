// src/features/reportes/pages/ReportesPage.jsx
import MainLayout from '../../../components/layout/MainLayout'
import IndicadoresCard from '../components/IndicadoresCard'
import DashboardChart from '../../../components/charts/DashboardChart/DashboardChart'
import Button from '../../../components/common/Button/Button'
import { getKPIs, exportarReporte } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import './ReportesPage.css'

const ReportesPage = () => {
  const { data: kpis, loading } = useFetch(getKPIs)
  const { success, error }      = useNotification()

  const chartEstados = [
    { name: 'Pendientes',  valor: kpis?.pendientes  || 0 },
    { name: 'Aprobadas',   valor: kpis?.aprobadas   || 0 },
    { name: 'En curso',    valor: kpis?.enCurso     || 0 },
    { name: 'Finalizadas', valor: kpis?.finalizadas || 0 },
  ]

  const handleExportar = async () => {
    try {
      const res = await exportarReporte()
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a   = document.createElement('a')
      a.href     = url
      a.download = 'reporte-edutrack.xlsx'
      a.click()
      success('Reporte exportado correctamente')
    } catch {
      error('Error al exportar el reporte')
    }
  }

  return (
    <MainLayout title="Reportes y KPIs">
      <div className="reportes-page">

        <div className="reportes-header">
          <div>
            <h2 className="reportes-header__title">Reportes</h2>
            <p className="reportes-header__sub">Indicadores en tiempo real del sistema</p>
          </div>
          <Button onClick={handleExportar} variant="outline">
            📊 Exportar Excel
          </Button>
        </div>

        {loading ? (
          <p className="reportes-loading">Cargando indicadores...</p>
        ) : (
          <>
            <div className="reportes-kpis">
              <IndicadoresCard
                titulo="Total solicitudes"
                valor={kpis?.total || 0}
                icon="📋"
                color="bg-blue-50 border-blue-200"
              />
              <IndicadoresCard
                titulo="Prácticas en curso"
                valor={kpis?.enCurso || 0}
                icon="🎓"
                color="bg-green-50 border-green-200"
              />
              <IndicadoresCard
                titulo="Convenios activos"
                valor={kpis?.convenios || 0}
                icon="🤝"
                color="bg-purple-50 border-purple-200"
              />
              <IndicadoresCard
                titulo="Horas promedio"
                valor={`${kpis?.horasProm || 0}h`}
                icon="⏱️"
                color="bg-yellow-50 border-yellow-200"
                subtitulo="Por estudiante"
              />
            </div>

            <DashboardChart
              data={chartEstados}
              title="Distribución de solicitudes por estado"
            />
          </>
        )}

      </div>
    </MainLayout>
  )
}

export default ReportesPage