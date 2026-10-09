// src/features/reportes/pages/ReportesPage.jsx
import { useState } from 'react'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend,
} from 'recharts'
import MainLayout       from '../../../shared/layout/MainLayout'
import IndicadoresCard  from '../components/IndicadoresCard'
import { getKPIs, exportarReporte } from '../api/reporteApi'
import useFetch         from '../../../shared/hooks/useFetch'
import ReportesDetalle  from '../components/ReportesDetalle'
import { useNotification } from '../../../shared/context/NotificationContext'
import './ReportesPage.css'
import { COLORES_GRAFICO } from '../../../shared/styles/paletaGraficos'

/* ── Íconos ── */
const IconExcel = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="8" y1="13" x2="16" y2="13"/>
    <line x1="8" y1="17" x2="16" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>
)
const IconSolicitudes = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)
const IconPracticas = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
    <path d="M6 12v5c3 3 9 3 12 0v-5"/>
  </svg>
)
const IconConvenios = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <path d="M9 13h6"/><path d="M9 17h4"/>
  </svg>
)
const IconHoras = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 7v5l3.5 3.5"/>
  </svg>
)
const IconBarChart = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="12" width="4" height="8"/><rect x="10" y="8" width="4" height="12"/>
    <rect x="17" y="4" width="4" height="16"/>
  </svg>
)
const IconLineChart = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
)

/* ── KPI config ── */
const KPI_CONFIG = [
  { key: 'total',     titulo: 'Total solicitudes', mod: 'blue',   Icon: IconSolicitudes, formato: v => v },
  { key: 'enCurso',   titulo: 'Prácticas en curso', mod: 'green',  Icon: IconPracticas,   formato: v => v },
  { key: 'convenios', titulo: 'Convenios activos',  mod: 'purple', Icon: IconConvenios,   formato: v => v },
  { key: 'horasProm', titulo: 'Horas promedio',     mod: 'yellow', Icon: IconHoras,       formato: v => `${v}h`,
    subtitulo: 'Por estudiante' },
]

/* ── Colores por estado ── */
const ESTADO_COLORS = {
  Pendientes:  COLORES_GRAFICO.ambar,
  Aprobadas:   COLORES_GRAFICO.azul,
  'En curso':  COLORES_GRAFICO.verde,
  Finalizadas: COLORES_GRAFICO.violeta,
}

/* ── Tooltip personalizado ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rp-tooltip">
      <p className="rp-tooltip__label">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} className="rp-tooltip__value" style={{ color: p.color || p.fill }}>
          {p.value} solicitudes
        </p>
      ))}
    </div>
  )
}

/* ── Skeleton ── */
const KpiSkeleton = () => (
  <div className="rp-kpis">
    {[...Array(4)].map((_, i) => <div key={i} className="rp-skeleton" />)}
  </div>
)

/* ════════════════════════════════════════ */
const ReportesPage = () => {
  const { data: kpis, loading } = useFetch(getKPIs)
  const { success, error }      = useNotification()
  const [chartTab, setChartTab] = useState('barras')

  const chartEstados = [
    { name: 'Pendientes',  valor: kpis?.pendientes  || 0 },
    { name: 'Aprobadas',   valor: kpis?.aprobadas   || 0 },
    { name: 'En curso',    valor: kpis?.enCurso     || 0 },
    { name: 'Finalizadas', valor: kpis?.finalizadas || 0 },
  ]

  // Datos de tendencia mensual (últimos 6 meses — reemplazar con datos reales)
  const tendenciaMensual = [
    { mes: 'Abr', solicitudes: 8,  aprobadas: 5 },
    { mes: 'May', solicitudes: 12, aprobadas: 8 },
    { mes: 'Jun', solicitudes: 9,  aprobadas: 6 },
    { mes: 'Jul', solicitudes: 15, aprobadas: 11 },
    { mes: 'Ago', solicitudes: 11, aprobadas: 7 },
    { mes: 'Sep', solicitudes: kpis?.total || 0, aprobadas: kpis?.aprobadas || 0 },
  ]

  const handleExportar = async () => {
    try {
      const res = await exportarReporte()
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url; a.download = 'reporte-edutrack.xlsx'; a.click()
      success('Reporte exportado correctamente')
    } catch {
      error('Error al exportar el reporte')
    }
  }

  return (
    <MainLayout title="Reportes y KPIs">
      <div className="reportes-page">

        {/* ── Encabezado ── */}
        <div className="reportes-header">
          <div>
            <h2 className="reportes-header__title">Reportes</h2>
            <p className="reportes-header__sub">Indicadores en tiempo real del sistema</p>
          </div>
          <button className="rp-btn-export" onClick={handleExportar}>
            <IconExcel /> Exportar Excel
          </button>
        </div>

        {/* ── KPIs ── */}
        {loading ? <KpiSkeleton /> : (
          <div className="rp-kpis">
            {KPI_CONFIG.map(({ key, titulo, subtitulo, mod, Icon, formato }) => (
              <IndicadoresCard
                key={key}
                titulo={titulo}
                valor={formato(kpis?.[key] || 0)}
                subtitulo={subtitulo}
                mod={mod}
                Icon={Icon}
              />
            ))}
          </div>
        )}

        {/* ── Gráficos ── */}
        {!loading && (
          <div className="rp-charts-grid">

            {/* Panel izquierdo — distribución por estado */}
            <div className="rp-chart-panel">
              <div className="rp-chart-panel__head">
                <div>
                  <h3 className="rp-chart-title">Distribución por estado</h3>
                  <p className="rp-chart-sub">Solicitudes agrupadas por etapa</p>
                </div>
                {/* Tabs */}
                <div className="rp-tabs">
                  <button
                    className={`rp-tab ${chartTab === 'barras' ? 'rp-tab--active' : ''}`}
                    onClick={() => setChartTab('barras')}
                  ><IconBarChart /> Barras</button>
                  <button
                    className={`rp-tab ${chartTab === 'tendencia' ? 'rp-tab--active' : ''}`}
                    onClick={() => setChartTab('tendencia')}
                  ><IconLineChart /> Tendencia</button>
                </div>
              </div>

              {/* Totales rápidos */}
              <div className="rp-estado-chips">
                {chartEstados.map(({ name, valor }) => (
                  <div key={name} className="rp-chip">
                    <span className="rp-chip__dot" style={{ background: ESTADO_COLORS[name] }} />
                    <span className="rp-chip__name">{name}</span>
                    <span className="rp-chip__val">{valor}</span>
                  </div>
                ))}
              </div>

              {/* Gráfico de barras */}
              {chartTab === 'barras' && (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartEstados} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                    barSize={36}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }}
                      axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }}
                      axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,.04)' }} />
                    <Bar dataKey="valor" radius={[6, 6, 0, 0]}>
                      {chartEstados.map(({ name }) => (
                        <Cell key={name} fill={ESTADO_COLORS[name]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}

              {/* Gráfico de líneas — tendencia */}
              {chartTab === 'tendencia' && (
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={tendenciaMensual} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis dataKey="mes" tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }}
                      axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }}
                      axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{
                      background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                      borderRadius: '8px', fontSize: '12px',
                    }} />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <Line type="monotone" dataKey="solicitudes" name="Solicitudes"
                      stroke={COLORES_GRAFICO.azul} strokeWidth={2.5} dot={{ r: 4, fill: COLORES_GRAFICO.azul }}
                      activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="aprobadas" name="Aprobadas"
                      stroke={COLORES_GRAFICO.verde} strokeWidth={2.5} dot={{ r: 4, fill: COLORES_GRAFICO.verde }}
                      activeDot={{ r: 6 }} strokeDasharray="5 3" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Panel derecho — resumen compacto */}
            <div className="rp-chart-panel rp-summary-panel">
              <div className="rp-chart-panel__head">
                <div>
                  <h3 className="rp-chart-title">Resumen del período</h3>
                  <p className="rp-chart-sub">Métricas clave actuales</p>
                </div>
              </div>

              <div className="rp-summary-list">
                {[
                  {
                    label: 'Tasa de aprobación',
                    value: kpis?.total
                      ? `${Math.round((kpis.aprobadas / kpis.total) * 100)}%`
                      : '—',
                    color: COLORES_GRAFICO.azul,
                    sub: `${kpis?.aprobadas || 0} de ${kpis?.total || 0} solicitudes`,
                  },
                  {
                    label: 'Prácticas activas',
                    value: kpis?.enCurso || 0,
                    color: COLORES_GRAFICO.verde,
                    sub: 'En ejecución ahora',
                  },
                  {
                    label: 'Convenios vigentes',
                    value: kpis?.convenios || 0,
                    color: COLORES_GRAFICO.violeta,
                    sub: 'Empresas con acuerdo',
                  },
                  {
                    label: 'Horas por estudiante',
                    value: `${kpis?.horasProm || 0}h`,
                    color: COLORES_GRAFICO.ambar,
                    sub: 'Promedio del período',
                  },
                  {
                    label: 'Solicitudes pendientes',
                    value: kpis?.pendientes || 0,
                    color: COLORES_GRAFICO.rojo,
                    sub: 'Requieren atención',
                  },
                ].map(({ label, value, color, sub }) => (
                  <div key={label} className="rp-summary-item">
                    <span className="rp-summary-bar" style={{ background: color }} />
                    <div className="rp-summary-info">
                      <span className="rp-summary-label">{label}</span>
                      <span className="rp-summary-sub">{sub}</span>
                    </div>
                    <span className="rp-summary-value" style={{ color }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Riesgo con motivo, por carrera y por empresa (NPS) */}
        <ReportesDetalle />
      </div>
    </MainLayout>
  )
}

export default ReportesPage