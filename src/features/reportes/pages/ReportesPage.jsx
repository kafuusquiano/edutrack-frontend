// src/features/reportes/pages/ReportesPage.jsx
// Reportes de la coordinación: cifras de la institución, solicitudes por estado y el detalle (riesgo, carreras, empresas).
// Antes había una pestaña «Tendencia» con meses de ejemplo: se quitó porque no eran datos reales.
import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts'
import { Download } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getKPIs, exportarReporte } from '../api/reporteApi'
import useFetch from '../../../shared/hooks/useFetch'
import ReportesDetalle from '../components/ReportesDetalle'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Boton, EncabezadoPagina, EstadoError, Panel } from '../../../shared/ui'
import { COLORES_GRAFICO } from '../../../shared/styles/paletaGraficos'
import './ReportesPage.css'

/* ── Cifras principales ── */
const CIFRAS = [
  { clave: 'total',     texto: 'Solicitudes',        formato: v => v },
  { clave: 'enCurso',   texto: 'Prácticas en curso', formato: v => v },
  { clave: 'convenios', texto: 'Convenios activos',  formato: v => v },
  { clave: 'horasProm', texto: 'Horas promedio por estudiante', formato: v => `${v} h` },
]

/* ── Color de cada estado (los mismos tonos que las etiquetas de estado) ── */
const ESTADOS = [
  { nombre: 'Pendientes',  clave: 'pendientes',  color: COLORES_GRAFICO.pendiente },
  { nombre: 'Aprobadas',   clave: 'aprobadas',   color: COLORES_GRAFICO.ok },
  { nombre: 'En curso',    clave: 'enCurso',     color: COLORES_GRAFICO.info },
  { nombre: 'Finalizadas', clave: 'finalizadas', color: COLORES_GRAFICO.neutro },
]

const Globo = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const v = payload[0].value
  return (
    <div className="rp-globo">
      <p className="rp-globo__titulo">{label}</p>
      <p className="rp-globo__valor">{v} solicitud{v === 1 ? '' : 'es'}</p>
    </div>
  )
}

const ReportesPage = () => {
  const { data: kpis, loading, error: errorCarga, refetch } = useFetch(getKPIs, [], { silencioso: true })
  const { success, error } = useNotification()
  const [exportando, setExportando] = useState(false)

  const datos = ESTADOS.map(e => ({ ...e, valor: kpis?.[e.clave] || 0 }))
  const totalEstados = datos.reduce((a, d) => a + d.valor, 0)
  const cargando = loading && !kpis

  const handleExportar = async () => {
    setExportando(true)
    try {
      const res = await exportarReporte()
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url; a.download = 'reporte-edutrack.xlsx'; a.click()
      success('Reporte exportado correctamente')
    } catch {
      error('Error al exportar el reporte')
    } finally {
      setExportando(false)
    }
  }

  const resumen = [
    { texto: 'Tasa de aprobación', valor: kpis?.total ? `${Math.round((kpis.aprobadas / kpis.total) * 100)} %` : '—', sub: `${kpis?.aprobadas || 0} de ${kpis?.total || 0} solicitudes` },
    { texto: 'Prácticas activas', valor: kpis?.enCurso || 0, sub: 'En ejecución ahora' },
    { texto: 'Convenios vigentes', valor: kpis?.convenios || 0, sub: 'Empresas con acuerdo' },
    { texto: 'Solicitudes pendientes', valor: kpis?.pendientes || 0, sub: 'Esperan a coordinación', aviso: (kpis?.pendientes || 0) > 0 },
  ]

  return (
    <MainLayout title="Reportes y KPIs">
      <div className="rp">
        <EncabezadoPagina titulo="Reportes" descripcion="Indicadores de las prácticas de tu institución, al día."
          acciones={<Boton variante="secundario" icono={Download} cargando={exportando} onClick={handleExportar}>Exportar Excel</Boton>} />

        {errorCarga && !kpis ? <Panel><EstadoError onReintentar={refetch}>{errorCarga}</EstadoError></Panel> : (
          <>
            <dl className="rp-cifras" aria-label="Indicadores principales">
              {CIFRAS.map(c => (
                <div key={c.clave}><dt>{c.texto}</dt><dd>{cargando ? '—' : c.formato(kpis?.[c.clave] || 0)}</dd></div>
              ))}
            </dl>

            <div className="rp-rejilla">
              <Panel titulo="Solicitudes por estado" descripcion={cargando ? undefined : `${totalEstados} en total`}>
                {cargando ? <div className="rp-cargando" role="status" aria-label="Cargando gráfico" /> : (
                  <>
                    <div className="rp-grafico" aria-hidden="true">
                      <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={datos} margin={{ top: 20, right: 8, left: -20, bottom: 0 }} barSize={40}>
                          <CartesianGrid stroke={COLORES_GRAFICO.linea} vertical={false} />
                          <XAxis dataKey="nombre" tick={{ fontSize: 12, fill: COLORES_GRAFICO.texto3 }} axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: COLORES_GRAFICO.texto3 }} axisLine={false} tickLine={false} />
                          <Tooltip content={<Globo />} cursor={{ fill: 'rgba(1, 25, 97, .04)' }} />
                          <Bar dataKey="valor" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                            {datos.map(d => <Cell key={d.clave} fill={d.color} />)}
                            <LabelList dataKey="valor" position="top" style={{ fontSize: 12, fontWeight: 700, fill: '#1A1F2E' }} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    {/* La misma información en texto, para lectores de pantalla y para leer las cifras exactas */}
                    <ul className="rp-leyenda">
                      {datos.map(d => (
                        <li key={d.clave}>
                          <span className={`rp-leyenda__punto rp-leyenda__punto--${d.clave}`} aria-hidden="true" />
                          <span className="rp-leyenda__nombre">{d.nombre}</span>
                          <span className="rp-leyenda__valor">{d.valor}</span>
                          <span className="rp-leyenda__pct">{totalEstados ? `${Math.round((d.valor / totalEstados) * 100)} %` : '—'}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Panel>

              <Panel titulo="Resumen" descripcion="Métricas clave actuales">
                <dl className="rp-resumen">
                  {resumen.map(r => (
                    <div key={r.texto} className={r.aviso ? 'es-pendiente' : undefined}>
                      <dt>{r.texto}<span>{r.sub}</span></dt>
                      <dd>{cargando ? '—' : r.valor}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            </div>
          </>
        )}

        {/* Riesgo con motivo, por carrera y por empresa (NPS) */}
        <ReportesDetalle />
      </div>
    </MainLayout>
  )
}

export default ReportesPage
