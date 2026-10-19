// Reportes de la coordinación: estudiantes en riesgo (con motivo), resumen por carrera y por empresa
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import useFetch from '../../../shared/hooks/useFetch'
import { getEstudiantesRiesgo, getReportePorCarrera, getReportePorEmpresa } from '../api/reporteApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { RUTAS_POR_ROL } from '../../../config/rutasPorRol'
import { formatDate } from '../../../shared/utils/formatDate'
import { Avatar, Estado, EstadoError, EstadoVacio, Panel, Pestanas, Progreso, Tabla } from '../../../shared/ui'
import './ReportesDetalle.css'
import { t } from '../../../shared/i18n'

const PESTANAS = [
  { valor: 'riesgo',  etiqueta: 'En riesgo' },
  { valor: 'carrera', etiqueta: 'Por carrera' },
  { valor: 'empresa', etiqueta: 'Por empresa' },
]

const valor = (v, sufijo = '') => (v === null || v === undefined ? '—' : `${v}${sufijo}`)
const Cifra = ({ children }) => <span className="rd-cifra">{children}</span>

// NPS: de -100 a 100. Sobre 30 es bueno; negativo, más detractores que promotores
const tonoNps = (n) => (n === null || n === undefined ? 'neutro' : n >= 30 ? 'ok' : n >= 0 ? 'pendiente' : 'peligro')

const Riesgo = () => {
  const { user } = useAuthContext()
  const { data, loading, error, refetch } = useFetch(getEstudiantesRiesgo, [], { silencioso: true })
  if (error && !data) return <EstadoError onReintentar={refetch}>{error}</EstadoError>
  if (loading && !data) return <div className="rd-cargando" role="status" aria-label={t('Cargando estudiantes en riesgo')} />
  if (!data?.length) return <EstadoVacio icono={ShieldCheck} titulo="Nadie en riesgo">Ninguna práctica activa muestra señales de riesgo.</EstadoVacio>
  const ruta = RUTAS_POR_ROL[user?.rol]?.seguimiento
  return (
    <ul className="rd-riesgo">
      {data.map(e => {
        const alto = e.nivel === 'ALTO'
        return (
          <li key={e.solicitudId} className="rd-riesgo__item">
            <div className="rd-riesgo__cabecera">
              <Avatar nombre={e.nombre} tamano="sm" className="ui-avatar--estudiante" decorativo />
              <div className="rd-riesgo__textos">
                <p className="rd-riesgo__nombre">{e.nombre}</p>
                <p className="rd-meta">{e.carrera || t('Sin carrera')} · {e.empresa} · {t('termina el {{fecha}}', { fecha: formatDate(e.fechaFin) })}</p>
              </div>
              <Estado tono={alto ? 'peligro' : 'pendiente'}>{t(alto ? 'Riesgo alto' : 'Riesgo medio')}</Estado>
            </div>
            <Progreso valor={e.horasAcumuladas} total={e.horasRequeridas} compacto etiqueta="Horas aprobadas" />
            {(e.motivos || []).length > 0 && <ul className="rd-motivos">{e.motivos.map(m => <li key={m}>{m}</li>)}</ul>}
            {ruta && <Link className="ds-enlace" to={`${ruta}?solicitud=${e.solicitudId}`}>{t('Ver seguimiento')} <ArrowRight size={16} aria-hidden="true" /></Link>}
          </li>
        )
      })}
    </ul>
  )
}

const PorCarrera = () => {
  const { data, loading, error, refetch } = useFetch(getReportePorCarrera, [], { silencioso: true })
  return (
    <Tabla etiqueta="Reporte por carrera" claveFila="carrera" filas={data || []} cargando={loading && !data}
      error={data ? null : error} onReintentar={refetch} vacio={{ titulo: 'Sin datos todavía' }}
      columnas={[
        { clave: 'carrera', etiqueta: 'Carrera', principal: true },
        { clave: 'estudiantes', etiqueta: 'Estudiantes', alinear: 'fin', render: f => <Cifra>{valor(f.estudiantes)}</Cifra> },
        { clave: 'practicas', etiqueta: 'Prácticas', alinear: 'fin', render: f => <Cifra>{valor(f.practicas)}</Cifra> },
        { clave: 'enCurso', etiqueta: 'En curso', alinear: 'fin', render: f => <Cifra>{valor(f.enCurso)}</Cifra> },
        { clave: 'finalizadas', etiqueta: 'Finalizadas', alinear: 'fin', render: f => <Cifra>{valor(f.finalizadas)}</Cifra> },
        { clave: 'horasPromedioFinalizadas', etiqueta: 'Horas promedio (finalizadas)', alinear: 'fin', render: f => <Cifra>{valor(f.horasPromedioFinalizadas)}</Cifra> },
        { clave: 'evaluacionPromedio', etiqueta: 'Evaluación promedio', alinear: 'fin', render: f => <Cifra>{valor(f.evaluacionPromedio, ' / 5')}</Cifra> },
      ]} />
  )
}

const PorEmpresa = () => {
  const { data, loading, error, refetch } = useFetch(getReportePorEmpresa, [], { silencioso: true })
  return (
    <>
      <Tabla etiqueta="Reporte por empresa" claveFila="empresa" filas={data || []} cargando={loading && !data}
        error={data ? null : error} onReintentar={refetch} vacio={{ titulo: 'Sin datos todavía' }}
        columnas={[
          { clave: 'empresa', etiqueta: 'Empresa', principal: true },
          { clave: 'practicantes', etiqueta: 'Practicantes', alinear: 'fin', render: f => <Cifra>{valor(f.practicantes)}</Cifra> },
          { clave: 'enCurso', etiqueta: 'En curso', alinear: 'fin', render: f => <Cifra>{valor(f.enCurso)}</Cifra> },
          { clave: 'finalizadas', etiqueta: 'Finalizadas', alinear: 'fin', render: f => <Cifra>{valor(f.finalizadas)}</Cifra> },
          { clave: 'evaluacionAPracticantes', etiqueta: 'Evaluación a practicantes', alinear: 'fin', render: f => <Cifra>{valor(f.evaluacionAPracticantes, ' / 5')}</Cifra> },
          { clave: 'satisfaccionEstudiantes', etiqueta: 'Satisfacción de estudiantes', alinear: 'fin', render: f => <Cifra>{valor(f.satisfaccionEstudiantes, ' / 5')}</Cifra> },
          {
            clave: 'nps', etiqueta: 'NPS', alinear: 'fin',
            render: f => f.nps === null || f.nps === undefined ? '—' : (
              <Estado tono={tonoNps(f.nps)}>{f.nps}<span className="ds-oculto"> ({t('{{n}} respuestas', { n: f.respuestasEncuesta })})</span></Estado>
            ),
          },
        ]} />
      <p className="rd-nota">
        {t('NPS (de -100 a 100): porcentaje de estudiantes que recomendarían la empresa (9-10) menos los que no (0-6). Ayuda a decidir qué convenios renovar.')}
      </p>
    </>
  )
}

const ReportesDetalle = () => {
  const [pestana, setPestana] = useState('riesgo')
  return (
    <Panel relleno={false} titulo="Detalle" className="rd">
      <div className="rd-pestanas">
        <Pestanas etiqueta="Reportes detallados" valor={pestana} onCambiar={setPestana} opciones={PESTANAS} />
      </div>
      <div className="rd-contenido" role="tabpanel">
        {pestana === 'riesgo' && <Riesgo />}
        {pestana === 'carrera' && <PorCarrera />}
        {pestana === 'empresa' && <PorEmpresa />}
      </div>
    </Panel>
  )
}

export default ReportesDetalle
